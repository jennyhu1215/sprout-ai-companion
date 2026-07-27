'use client';

import Link from 'next/link';
import { useState } from 'react';

type Message = {
  sender: 'emma' | 'sprout';
  text: string;
};

export default function SproutPage() {
  const [messages, setMessages] = useState<Message[]>([
    {
      sender: 'sprout',
      text: "Hi Emma! 🌱 What's on your mind today?",
    },
  ]);

  const [input, setInput] = useState('');

  const mockReply = (message: string) => {
    const text = message.toLowerCase();

    if (text.includes('math')) {
      return "I remember math felt difficult last week. Want to try finishing it first today? 💪";
    }

    if (text.includes('homework')) {
      return "Great job working on your homework! Every small step helps us grow. 🌱";
    }

    if (
      text.includes("don't") ||
      text.includes("cant") ||
      text.includes("can't")
    ) {
      return "That's okay. Big challenges become smaller when we take one step at a time. ❤️";
    }

    if (text.includes('piano')) {
      return "Piano sounds fun! Maybe we can finish homework first and enjoy piano afterward. 🎹";
    }

    return "I'm here for you. Let's figure it out together! 🌱";
  };

  const sendMessage = () => {
    if (!input.trim()) return;

    const userMessage: Message = {
      sender: 'emma',
      text: input,
    };

    const aiMessage: Message = {
      sender: 'sprout',
      text: mockReply(input),
    };

    setMessages((prev) => [...prev, userMessage, aiMessage]);

    setInput('');
  };

  const quickMessage = (text: string) => {
    const userMessage: Message = {
      sender: 'emma',
      text,
    };

    const aiMessage: Message = {
      sender: 'sprout',
      text: mockReply(text),
    };

    setMessages((prev) => [...prev, userMessage, aiMessage]);
  };

  return (
    <main className="min-h-screen bg-[#FAF7F0] px-5 py-6">
      <div className="max-w-md mx-auto space-y-5">

        <h1 className="text-3xl font-bold text-[#2D4A22]">
          🌱 My Sprout
        </h1>

        {/* Avatar */}

        <div className="bg-white rounded-3xl p-6 shadow-sm border border-[#E8E0D5] text-center">

          <div className="text-7xl">
            🌱
          </div>

          <h2 className="mt-4 text-xl font-bold text-[#2D4A22]">
            Hi Emma!
          </h2>

          <p className="text-[#5A7D4A] mt-2">
            I'm so happy to see you again.
          </p>

        </div>

        {/* Care */}

        <div className="bg-white rounded-3xl p-5 shadow-sm border border-[#E8E0D5]">

          <h2 className="text-lg font-semibold text-[#2D4A22] mb-4">
            ❤️ Care for Sprout
          </h2>

          <div className="grid grid-cols-2 gap-3">

            <button className="rounded-2xl bg-[#EAF5E2] py-3">
              🤗 Give a Hug
            </button>

            <button className="rounded-2xl bg-[#EAF5E2] py-3">
              💧 Water Me
            </button>

            <button className="rounded-2xl bg-[#EAF5E2] py-3">
              ☀️ Encourage Me
            </button>

            <button className="rounded-2xl bg-[#EAF5E2] py-3">
              🎵 Play Together
            </button>

          </div>

        </div>

        {/* Chat */}

        <div className="bg-white rounded-3xl p-5 shadow-sm border border-[#E8E0D5]">

          <h2 className="text-lg font-semibold text-[#2D4A22] mb-4">
            💬 Talk with Sprout
          </h2>

          <div className="space-y-3 h-72 overflow-y-auto">

            {messages.map((message, index) => (

              <div
                key={index}
                className={`flex ${
                  message.sender === 'emma'
                    ? 'justify-end'
                    : 'justify-start'
                }`}
              >

                <div
                  className={`max-w-[80%] rounded-2xl px-4 py-3 text-sm ${
                    message.sender === 'emma'
                      ? 'bg-[#2D4A22] text-white'
                      : 'bg-[#EAF5E2] text-[#2D4A22]'
                  }`}
                >
                  {message.text}
                </div>

              </div>

            ))}

          </div>

          <div className="grid grid-cols-2 gap-2 mt-4">

            <button
              onClick={() => quickMessage('Help me plan today')}
              className="rounded-xl bg-[#F5F7EE] py-2 text-sm"
            >
              📝 Help me plan
            </button>

            <button
              onClick={() => quickMessage("I don't want to do math")}
              className="rounded-xl bg-[#F5F7EE] py-2 text-sm"
            >
              📚 Homework
            </button>

            <button
              onClick={() => quickMessage("I finished my homework")}
              className="rounded-xl bg-[#F5F7EE] py-2 text-sm"
            >
              🎉 I finished
            </button>

            <button
              onClick={() => quickMessage("I'm feeling frustrated")}
              className="rounded-xl bg-[#F5F7EE] py-2 text-sm"
            >
              😔 I'm upset
            </button>

          </div>

          <div className="flex gap-2 mt-4">

            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') sendMessage();
              }}
              placeholder="Talk to Sprout..."
              className="flex-1 rounded-xl border border-[#D8D8D8] px-4 py-2 outline-none"
            />

            <button
              onClick={sendMessage}
              className="rounded-xl bg-[#2D4A22] text-white px-5"
            >
              Send
            </button>

          </div>

        </div>
                {/* Today's Mood */}

        <div className="bg-white rounded-3xl p-5 shadow-sm border border-[#E8E0D5]">

          <h2 className="text-lg font-semibold text-[#2D4A22]">
            Today's Mood
          </h2>

          <p className="text-3xl mt-3">
            😊 Happy
          </p>

          <p className="text-sm text-[#5A7D4A] mt-2">
            Every conversation helps us grow a little more.
          </p>

        </div>

        {/* Quote */}

        <div className="bg-[#EAF5E2] rounded-3xl p-5">

          <p className="text-[#2D4A22] text-center leading-7 italic">
            "Every little step helps us grow together."
          </p>

        </div>

        <Link
          href="/"
          className="block text-center rounded-full bg-[#2D4A22] text-white py-3 font-semibold hover:bg-[#3A5B2C] transition-colors"
        >
          Back Home
        </Link>

      </div>
    </main>
  );
}