import { useState, useRef, useEffect } from "react";
import { useForm } from "react-hook-form";
import axiosClient from "../utils/axiosClient";
import { Send, Bot, User, Sparkles, Loader2 } from 'lucide-react';
import DOMPurify from 'dompurify';

function ChatAi({ problem }) {
    const [messages, setMessages] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const { register, handleSubmit, reset, formState: { errors } } = useForm();
    const messagesEndRef = useRef(null);

    useEffect(() => {
        // Set initial greeting with problem context
        if (problem) {
            setMessages([{
                role: 'model',
                parts: [{
                    text: `Hi! I'm your AI assistant for **${problem.title}**. I can help you with:\n\n• Understanding the problem\n• Providing hints without spoilers\n• Debugging your code\n• Explaining the optimal approach\n\nWhat would you like help with?`
                }]
            }]);
        }
    }, [problem]);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages]);

    const onSubmit = async (data) => {
        const userMessage = data.message.trim();
        if (!userMessage) return;

        const newUserMessage = { role: 'user', parts: [{ text: userMessage }] };
        setMessages(prev => [...prev, newUserMessage]);
        reset();
        setIsLoading(true);

        try {
            const response = await axiosClient.post("/ai/chat", {
                messages: [...messages, newUserMessage],
                title: problem.title,
                description: problem.description,
                testCases: problem.visibleTestCases,
                startCode: problem.startCode
            });

            setMessages(prev => [...prev, {
                role: 'model',
                parts: [{ text: response.data.message }]
            }]);
        } catch (error) {
            console.error("API Error:", error);
            const errorMessage = error.response?.data?.message || "Sorry, I couldn't process your request. Please try again.";
            setMessages(prev => [...prev, {
                role: 'model',
                parts: [{ text: errorMessage }]
            }]);
        } finally {
            setIsLoading(false);
        }
    };

    // Format message with markdown-like styling (sanitized for XSS protection)
    const formatMessage = (text) => {
        if (!text) return '';

        // Convert **bold** to styled spans
        let formatted = text.replace(/\*\*(.*?)\*\*/g, '<strong class="text-primary font-semibold">$1</strong>');

        // Convert `code` to styled spans
        formatted = formatted.replace(/`([^`]+)`/g, '<code class="bg-base-300 px-1.5 py-0.5 rounded text-sm font-mono">$1</code>');

        // Convert bullet points
        formatted = formatted.replace(/^• /gm, '<span class="text-primary mr-2">•</span>');

        // Convert newlines to breaks
        formatted = formatted.replace(/\n/g, '<br/>');

        // Sanitize HTML to prevent XSS attacks
        return DOMPurify.sanitize(formatted, {
            ALLOWED_TAGS: ['strong', 'code', 'span', 'br'],
            ALLOWED_ATTR: ['class']
        });
    };

    const quickPrompts = [
        "Give me a hint",
        "Explain the approach",
        "What's the time complexity?",
        "Help me debug"
    ];

    return (
        <div className="flex flex-col h-full max-h-[75vh] min-h-[500px]">
            {/* Header */}
            <div className="flex items-center gap-3 p-4 border-b border-base-300 bg-base-200/50">
                <div className="p-2 rounded-lg bg-gradient-to-br from-primary to-purple-600 shadow-lg">
                    <Bot className="h-5 w-5 text-white" />
                </div>
                <div>
                    <h3 className="font-semibold">AI Assistant</h3>
                    <p className="text-xs text-base-content/60">Powered by Gemini AI</p>
                </div>
                <div className="ml-auto flex items-center gap-1 text-xs text-success">
                    <span className="w-2 h-2 bg-success rounded-full animate-pulse"></span>
                    Online
                </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-base-100/50">
                {messages.length === 0 ? (
                    <div className="flex flex-col items-center justify-center h-full text-center p-6">
                        <div className="p-4 rounded-full bg-gradient-to-br from-primary/20 to-purple-500/20 mb-4">
                            <Sparkles className="h-8 w-8 text-primary" />
                        </div>
                        <h3 className="font-semibold text-lg mb-2">AI Assistant Ready</h3>
                        <p className="text-base-content/60 text-sm mb-4">
                            Ask me anything about this problem!
                        </p>
                    </div>
                ) : (
                    messages.map((msg, index) => (
                        <div
                            key={index}
                            className={`flex gap-3 ${msg.role === "user" ? "flex-row-reverse" : ""}`}
                        >
                            {/* Avatar */}
                            <div className={`flex-shrink-0 w-8 h-8 rounded-lg flex items-center justify-center ${
                                msg.role === "user"
                                    ? "bg-gradient-to-br from-secondary to-pink-600"
                                    : "bg-gradient-to-br from-primary to-purple-600"
                            } shadow-md`}>
                                {msg.role === "user" ? (
                                    <User className="h-4 w-4 text-white" />
                                ) : (
                                    <Bot className="h-4 w-4 text-white" />
                                )}
                            </div>

                            {/* Message bubble */}
                            <div className={`max-w-[80%] ${msg.role === "user" ? "text-right" : ""}`}>
                                <div
                                    className={`inline-block px-4 py-3 rounded-2xl text-sm leading-relaxed ${
                                        msg.role === "user"
                                            ? "bg-gradient-to-br from-secondary to-pink-600 text-white rounded-tr-md"
                                            : "bg-base-200 text-base-content rounded-tl-md border border-base-300"
                                    } shadow-sm`}
                                    dangerouslySetInnerHTML={{ __html: formatMessage(msg.parts[0].text) }}
                                />
                            </div>
                        </div>
                    ))
                )}

                {/* Loading indicator */}
                {isLoading && (
                    <div className="flex gap-3">
                        <div className="flex-shrink-0 w-8 h-8 rounded-lg flex items-center justify-center bg-gradient-to-br from-primary to-purple-600 shadow-md">
                            <Bot className="h-4 w-4 text-white" />
                        </div>
                        <div className="bg-base-200 px-4 py-3 rounded-2xl rounded-tl-md border border-base-300 shadow-sm">
                            <div className="flex items-center gap-2">
                                <Loader2 className="h-4 w-4 animate-spin text-primary" />
                                <span className="text-sm text-base-content/60">Thinking...</span>
                            </div>
                        </div>
                    </div>
                )}

                <div ref={messagesEndRef} />
            </div>

            {/* Quick prompts */}
            {messages.length <= 1 && (
                <div className="px-4 py-2 border-t border-base-300 bg-base-200/30">
                    <div className="flex flex-wrap gap-2">
                        {quickPrompts.map((prompt, index) => (
                            <button
                                key={index}
                                type="button"
                                onClick={() => {
                                    const fakeEvent = { message: prompt };
                                    onSubmit(fakeEvent);
                                }}
                                className="px-3 py-1.5 text-xs rounded-full bg-base-200 hover:bg-primary/10 hover:text-primary border border-base-300 transition-all duration-200"
                            >
                                {prompt}
                            </button>
                        ))}
                    </div>
                </div>
            )}

            {/* Input */}
            <form
                onSubmit={handleSubmit(onSubmit)}
                className="p-4 bg-base-200/50 border-t border-base-300"
            >
                <div className="flex items-center gap-2">
                    <input
                        placeholder="Ask me anything..."
                        className="input input-bordered flex-1 bg-base-100 shadow-[inset_0_2px_6px_rgba(0,0,0,0.08)] focus:shadow-[inset_0_2px_6px_rgba(0,0,0,0.08),0_0_0_2px_rgba(99,102,241,0.2)] transition-shadow"
                        disabled={isLoading}
                        {...register("message", { required: true, minLength: 2 })}
                    />
                    <button
                        type="submit"
                        className="btn btn-primary btn-circle shadow-[0_4px_15px_-4px_rgba(99,102,241,0.5)] hover:shadow-[0_6px_20px_-4px_rgba(99,102,241,0.6)] hover:-translate-y-0.5 transition-all duration-200"
                        disabled={isLoading || errors.message}
                    >
                        {isLoading ? (
                            <Loader2 className="h-5 w-5 animate-spin" />
                        ) : (
                            <Send className="h-5 w-5" />
                        )}
                    </button>
                </div>
            </form>
        </div>
    );
}

export default ChatAi;
