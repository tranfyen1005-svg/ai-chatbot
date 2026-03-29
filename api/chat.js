export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { password, messages } = req.body;

  // Xác thực mật khẩu
  if (password !== process.env.CHAT_PASSWORD) {
    return res.status(401).json({ error: 'Sai mật khẩu! Vui lòng thử lại.' });
  }

  try {
    const response = await fetch('https://integrate.api.nvidia.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${process.env.NVIDIA_API_KEY}`,
      },
      body: JSON.stringify({
        model: 'nvidia/nemotron-3-super-120b-a12b',
        messages: [
          {
            role: 'system',
            content: 'Bạn là trợ lý AI chuyên về AI và AI Agent. Trả lời bằng tiếng Việt, ngắn gọn, dễ hiểu.'
          },
          ...messages
        ],
        temperature: 0.7,
        max_tokens: 1024,
        stream: false
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      return res.status(response.status).json({ error: data.error?.message || 'Lỗi từ NVIDIA API' });
    }

    const reply = data.choices?.[0]?.message?.content || 'Không có phản hồi';
    return res.status(200).json({ reply });

  } catch (err) {
    return res.status(500).json({ error: 'Lỗi server: ' + err.message });
  }
}
