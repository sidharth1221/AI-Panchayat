import os
import hashlib
from cryptography.hazmat.primitives.ciphers.aead import AESGCM
from vega.config import Config

def get_key():
    """Derive a 32-byte key from the INTERNAL_SECRET using SHA-256."""
    secret = Config.INTERNAL_SECRET
    if not secret:
        raise ValueError("INTERNAL_SECRET is not set in environment variables.")
    return hashlib.sha256(secret.encode()).digest()

def encrypt(plaintext: str) -> str:
    """
    Encrypts text using AES-256-GCM.
    Returns format: iv_hex:tag_hex:ciphertext_hex
    """
    if not plaintext:
        return ""
    
    key = get_key()
    aesgcm = AESGCM(key)
    iv = os.urandom(12) # 96-bit IV is standard for GCM
    
    # AESGCM.encrypt returns ciphertext + tag appended
    # But for clarity and compatibility with other libs, we might want to handle tag explicitly if needed.
    # However, python cryptography's encrypt returns ciphertext + tag.
    # Let's check Node.js crypto compatibility. Node's decipher.setAuthTag() expects tag separately.
    # So we should probably separate them if possible, or just know that the last 16 bytes are the tag.
    
    ciphertext_with_tag = aesgcm.encrypt(iv, plaintext.encode(), None)
    
    # Split tag (last 16 bytes) and ciphertext
    tag = ciphertext_with_tag[-16:]
    ciphertext = ciphertext_with_tag[:-16]
    
    return f"{iv.hex()}:{tag.hex()}:{ciphertext.hex()}"

def decrypt(encrypted_text: str) -> str:
    """
    Decrypts text using AES-256-GCM.
    Expects format: iv_hex:tag_hex:ciphertext_hex
    Supports key rotation via INTERNAL_SECRET_OLD.
    """
    if not encrypted_text:
        return ""
        
    try:
        iv_hex, tag_hex, ciphertext_hex = encrypted_text.split(":")
        
        iv = bytes.fromhex(iv_hex)
        tag = bytes.fromhex(tag_hex)
        ciphertext = bytes.fromhex(ciphertext_hex)
        
        # Reconstruct ciphertext + tag for cryptography lib
        data = ciphertext + tag
        
        # Try current key
        try:
            key = get_key()
            aesgcm = AESGCM(key)
            decrypted_bytes = aesgcm.decrypt(iv, data, None)
            return decrypted_bytes.decode()
        except Exception:
            # Try old key if available
            old_secret = os.getenv("INTERNAL_SECRET_OLD")
            if old_secret:
                old_key = hashlib.sha256(old_secret.encode()).digest()
                aesgcm_old = AESGCM(old_key)
                decrypted_bytes = aesgcm_old.decrypt(iv, data, None)
                return decrypted_bytes.decode()
            else:
                raise # Re-raise if no old key or old key also fails
                
    except Exception as e:
        print(f"Decryption failed: {e}")
        return "[Encrypted Data]"
