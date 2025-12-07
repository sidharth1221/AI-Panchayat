"use client"

import { useState, useRef, useEffect } from "react"
import { Send, Image as ImageIcon, Loader2 } from "lucide-react"
import { cn } from "@/lib/utils"

interface PetitionInputProps {
    onSubmit: (text: string, image: File | null, mode: "speed" | "council" | "multitask") => Promise<void>
    isLoading: boolean
}

export function PetitionInput({ onSubmit, isLoading }: PetitionInputProps) {
    const [text, setText] = useState("")
    const [image, setImage] = useState<File | null>(null)
    const [mode, setMode] = useState<"speed" | "council" | "multitask">("speed")
    const textareaRef = useRef<HTMLTextAreaElement>(null)
    const fileInputRef = useRef<HTMLInputElement>(null)

    // Auto-resize textarea
    useEffect(() => {
        if (textareaRef.current) {
            textareaRef.current.style.height = "auto"
            textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 200)}px`
        }
    }, [text])

    const handleSubmit = async () => {
        if (!text.trim() && !image) return
        await onSubmit(text, image, mode)
        setText("")
        setImage(null)
        if (textareaRef.current) textareaRef.current.style.height = "auto"
    }

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault()
            handleSubmit()
        }
    }

    return (
        <div className="fixed bottom-0 left-0 w-full bg-background/80 backdrop-blur-lg border-t border-border p-4 pb-6 z-40">
            <div className="container mx-auto max-w-3xl relative">
                {image && (
                    <div className="absolute -top-16 left-0 bg-card border border-border p-2 rounded-lg flex items-center gap-2 animate-in slide-in-from-bottom-2">
                        <span className="text-xs truncate max-w-[200px]">{image.name}</span>
                        <button
                            onClick={() => setImage(null)}
                            className="text-destructive hover:bg-destructive/10 rounded-full p-1"
                        >
                            ×
                        </button>
                    </div>
                )}

                {/* Mode Slider */}
                <div className="absolute -top-12 right-0 flex items-center gap-2 bg-muted/80 p-1 rounded-full border border-border">
                    <button
                        onClick={() => setMode("speed")}
                        className={cn(
                            "px-3 py-1 rounded-full text-xs font-medium transition-all",
                            mode === "speed" ? "bg-primary text-primary-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
                        )}
                    >
                        ⚡ Speed
                    </button>
                    <button
                        onClick={() => setMode("council")}
                        className={cn(
                            "px-3 py-1 rounded-full text-xs font-medium transition-all",
                            mode === "council" ? "bg-purple-600 text-white shadow-sm" : "text-muted-foreground hover:text-foreground"
                        )}
                    >
                        🏛️ Council
                    </button>
                    <button
                        onClick={() => setMode("multitask")}
                        className={cn(
                            "px-3 py-1 rounded-full text-xs font-medium transition-all",
                            mode === "multitask" ? "bg-orange-600 text-white shadow-sm" : "text-muted-foreground hover:text-foreground"
                        )}
                    >
                        🔀 Multi-Task
                    </button>
                </div>

                <div className="flex items-end gap-2 bg-muted/50 p-2 rounded-xl border border-transparent focus-within:border-primary/50 transition-colors">
                    <button
                        onClick={() => fileInputRef.current?.click()}
                        className="p-2 text-muted-foreground hover:text-foreground hover:bg-background rounded-lg transition-colors"
                        title="Upload Image"
                    >
                        <ImageIcon className="w-5 h-5" />
                    </button>
                    <input
                        type="file"
                        ref={fileInputRef}
                        className="hidden"
                        accept="image/*"
                        onChange={(e) => e.target.files?.[0] && setImage(e.target.files[0])}
                    />

                    <textarea
                        ref={textareaRef}
                        value={text}
                        onChange={(e) => setText(e.target.value)}
                        onKeyDown={handleKeyDown}
                        placeholder={
                            mode === "speed"
                                ? "Ask Vayu for a quick answer..."
                                : mode === "multitask"
                                    ? "Assign multiple tasks to the Council..."
                                    : "Petition the Council for a verdict..."
                        }
                        className="flex-1 bg-transparent border-none focus:ring-0 resize-none max-h-[200px] py-2 px-1 text-sm md:text-base"
                        rows={1}
                    />

                    <button
                        onClick={handleSubmit}
                        disabled={isLoading || (!text.trim() && !image)}
                        className={cn(
                            "p-2 rounded-lg transition-all duration-200",
                            (text.trim() || image) && !isLoading
                                ? "bg-primary text-primary-foreground hover:bg-primary/90"
                                : "bg-muted text-muted-foreground cursor-not-allowed"
                        )}
                    >
                        {isLoading ? (
                            <Loader2 className="w-5 h-5 animate-spin" />
                        ) : (
                            <Send className="w-5 h-5" />
                        )}
                    </button>
                </div>
                <p className="text-[10px] text-center mt-2 text-muted-foreground">
                    AI Panchayat can make mistakes. Verify important information.
                </p>
            </div>
        </div>
    )
}
