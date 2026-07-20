// app/chat/page.tsx

export default function ChatPage() {
  const messages = [
    { id: 1, sender: 'user', text: 'I have school today, and piano after.' },
    {
      id: 2,
      sender: 'ai',
      text: 'Good job planning ahead! Which feels harder, math or piano?',
    },
  ];

  return (
    <div className="min-h-screen bg-[#FAF7F0] flex flex-col">
      {/* Header */}
      <div className="bg-white px-5 py-4 flex items-center gap-3 shadow-sm border-b border-[#E8E0D5]">
        <a href="/" className="text-2xl hover:opacity-70 transition">
          ←
        </a>
        <div className="w-8 h-8 bg-[#FDE68A] rounded-full flex items-center justify-center text-sm">
          🌿
        </div>
        <span className="font-bold text-[#2D4A22]">Sprout</span>
        <span className="ml-auto text-xs bg-[#F0F7ED] px-2 py-1 rounded-full text-[#2D4A22]">
          Growing Together
        </span>
      </div>

      {/* Message List */}
      <div className="flex-1 overflow-y-auto p-5 space-y-4">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-[80%] px-4 py-3 rounded-2xl ${
                msg.sender === 'user'
                  ? 'bg-[#2D4A22] text-white rounded-tr-none'
                  : 'bg-white border border-[#E8E0D5] text-[#2D4A22] rounded-tl-none'
              }`}
            >
              <p className="text-sm leading-relaxed">{msg.text}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Fake Input Bar */}
      <div className="bg-white border-t border-[#E8E0D5] px-5 py-3 flex items-center gap-3">
        <div className="flex-1 bg-[#F0F7ED] rounded-full px-5 py-2.5 text-sm text-gray-400">
          Write a message...
        </div>
        <div className="bg-[#2D4A22] text-white rounded-full px-4 py-2.5 text-sm font-medium">
          Send
        </div>
      </div>
    </div>
  );
}