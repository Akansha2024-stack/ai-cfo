import React, { useState, useRef, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Send, Bot, User, Loader2, Sparkles } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { cn } from '@/lib/utils';

const quickPrompts = [
  "What is my current profit margin?",
  "Show me GST filing deadlines",
  "Analyze my cash flow trend",
  "Suggest ways to reduce expenses",
  "What are the tax-saving options for FY26?",
  "Explain TDS provisions for consultants",
];

export default function AIAssistant() {
  const [messages, setMessages] = useState([
    { role: 'assistant', content: 'Hello! I\'m your AI CFO Assistant. I can help you with financial analysis, tax planning, compliance queries, and business insights. What would you like to know?' }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = async (text) => {
    if (!text.trim() || isLoading) return;
    const userMessage = { role: 'user', content: text };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    const response = await base44.integrations.Core.InvokeLLM({
      prompt: `You are an AI CFO Assistant for an Indian business. You are an expert in Indian taxation (GST, Income Tax, TDS), compliance (ROC, PF/ESI), financial analysis, and business advisory.

Answer the following question with actionable, specific advice. Use Indian Rupee (₹) format. Be concise but thorough.

Context: The user's business has revenue of ₹82,45,000 with expenses of ₹41,20,000 and a profit margin of 32%. 

User question: ${text}`,
    });

    setMessages(prev => [...prev, { role: 'assistant', content: response }]);
    setIsLoading(false);
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div>
        <h1 className="text-2xl font-display font-bold tracking-tight">AI Financial Assistant</h1>
        <p className="text-sm text-muted-foreground mt-1">Ask anything about finance, tax, and compliance</p>
      </div>

      {/* Quick prompts */}
      {messages.length <= 1 && (
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
          {quickPrompts.map((prompt, idx) => (
            <button
              key={idx}
              onClick={() => sendMessage(prompt)}
              className="p-3 text-left text-sm bg-card border border-border rounded-xl hover:border-primary/30 hover:shadow-md transition-all"
            >
              <Sparkles className="w-4 h-4 text-amber-500 mb-2" />
              {prompt}
            </button>
          ))}
        </div>
      )}

      {/* Chat */}
      <Card className="rounded-2xl border-border">
        <CardContent className="p-4">
          <div className="h-[55vh] overflow-y-auto space-y-4 mb-4 pr-2">
            {messages.map((msg, idx) => (
              <div key={idx} className={cn("flex gap-3", msg.role === 'user' ? "justify-end" : "justify-start")}>
                {msg.role === 'assistant' && (
                  <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-indigo-500 to-indigo-700 flex items-center justify-center shrink-0 mt-0.5">
                    <Bot className="w-4 h-4 text-white" />
                  </div>
                )}
                <div className={cn(
                  "max-w-[80%] rounded-2xl px-4 py-3",
                  msg.role === 'user'
                    ? "bg-primary text-primary-foreground"
                    : "bg-secondary/70"
                )}>
                  {msg.role === 'user' ? (
                    <p className="text-sm">{msg.content}</p>
                  ) : (
                    <ReactMarkdown className="text-sm prose prose-sm prose-slate max-w-none [&>*:first-child]:mt-0 [&>*:last-child]:mb-0">
                      {msg.content}
                    </ReactMarkdown>
                  )}
                </div>
                {msg.role === 'user' && (
                  <div className="w-8 h-8 rounded-xl bg-primary/10 flex items-center justify-center shrink-0 mt-0.5">
                    <User className="w-4 h-4 text-primary" />
                  </div>
                )}
              </div>
            ))}
            {isLoading && (
              <div className="flex gap-3">
                <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-indigo-500 to-indigo-700 flex items-center justify-center shrink-0">
                  <Bot className="w-4 h-4 text-white" />
                </div>
                <div className="bg-secondary/70 rounded-2xl px-4 py-3">
                  <Loader2 className="w-4 h-4 animate-spin text-muted-foreground" />
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          <form
            onSubmit={(e) => { e.preventDefault(); sendMessage(input); }}
            className="flex gap-2"
          >
            <Input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about finances, taxes, compliance..."
              className="flex-1 rounded-xl bg-secondary/30"
              disabled={isLoading}
            />
            <Button type="submit" size="icon" className="rounded-xl shrink-0" disabled={isLoading || !input.trim()}>
              <Send className="w-4 h-4" />
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}