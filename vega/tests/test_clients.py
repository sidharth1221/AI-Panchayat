import pytest
from unittest.mock import MagicMock, AsyncMock, patch
from vega.clients import SanjayaClient, VayuClient, AryabhataClient, ChanakyaClient, RamanujanClient

# We mock the underlying libraries (google.generativeai, groq, etc.)
# because we don't want to make real API calls.

@pytest.mark.asyncio
async def test_sanjaya_client_generate(mocker):
    mock_genai = mocker.patch("vega.clients.genai")
    mock_model = MagicMock()
    mock_response = AsyncMock()
    mock_response.text = "Gemini Response"
    mock_model.generate_content_async = AsyncMock(return_value=mock_response)
    mock_genai.GenerativeModel.return_value = mock_model
    
    client = SanjayaClient()
    response = await client.generate("Test prompt")
    
    assert response == "Gemini Response"
    mock_model.generate_content_async.assert_called_once()

@pytest.mark.asyncio
async def test_vayu_client_generate(mocker):
    mock_groq = mocker.patch("vega.clients.AsyncGroq")
    mock_client_instance = mock_groq.return_value
    # Helper to make the create method async
    mock_create = AsyncMock()
    mock_client_instance.chat.completions.create = mock_create
    
    mock_choice = MagicMock()
    mock_choice.message.content = "Llama Response"
    mock_create.return_value = MagicMock(choices=[mock_choice])
    
    client = VayuClient()
    response = await client.generate("Test prompt")
    
    assert response == "Llama Response"
    mock_create.assert_called_once()

@pytest.mark.asyncio
async def test_aryabhata_client_generate(mocker):
    mock_mistral = mocker.patch("vega.clients.Mistral")
    mock_client_instance = mock_mistral.return_value
    
    mock_complete = AsyncMock()
    mock_client_instance.chat.complete_async = mock_complete
    
    mock_choice = MagicMock()
    mock_choice.message.content = "Mistral Response"
    mock_complete.return_value = MagicMock(choices=[mock_choice])
    
    client = AryabhataClient()
    response = await client.generate("Test prompt")
    
    assert response == "Mistral Response"

@pytest.mark.asyncio
async def test_clients_handle_exception_gracefully(mocker):
    """Test that clients return error string rather than crashing on API failure."""
    mock_genai = mocker.patch("vega.clients.genai")
    mock_model = MagicMock()
    # Simulate exception
    mock_model.generate_content_async.side_effect = Exception("API Error")
    mock_genai.GenerativeModel.return_value = mock_model
    
    # We need to mock the fallback model in Sanjaya too
    # Sanjaya has self.model and self.flash_model
    # The code tries self.flash_model if self.model failes
    
    client = SanjayaClient()
    # Mock fallback too to ensure we see the final error
    client.flash_model.generate_content_async = AsyncMock(side_effect=Exception("Fallback also failed"))
    
    response = await client.generate("Test")
    assert "Error" in response
