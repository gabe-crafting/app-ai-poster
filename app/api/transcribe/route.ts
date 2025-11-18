import { NextResponse } from 'next/server';

export async function POST(req: Request) {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    return NextResponse.json({ error: 'Missing OPENAI_API_KEY' }, { status: 500 });
  }

  const formData = await req.formData();
  const audio = formData.get('audio');

  if (!(audio instanceof File)) {
    return NextResponse.json({ error: 'Audio file not provided' }, { status: 400 });
  }

  const openAiForm = new FormData();
  openAiForm.append('file', audio, 'speech.webm');
  openAiForm.append('model', 'whisper-1');
  openAiForm.append('response_format', 'json');

  try {
    const response = await fetch('https://api.openai.com/v1/audio/transcriptions', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
      },
      body: openAiForm,
    });

    if (!response.ok) {
      const errorText = await response.text();
      return NextResponse.json(
        { error: 'Transcription failed', detail: errorText },
        { status: response.status }
      );
    }

    const data = (await response.json()) as { text?: string };
    return NextResponse.json({ text: data.text ?? '' });
  } catch (error) {
    console.error('Whisper transcription error', error);
    return NextResponse.json({ error: 'Unable to process audio' }, { status: 500 });
  }
}


