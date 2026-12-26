'use client';

import { useEffect, useState } from 'react';

const WIDTH = 1200;

/** Makes the photo at most 1200px wide, so that it uploads quickly and does not slow the website down. */
export async function shrink(file: File) {
  const picture = await createImageBitmap(file);
  const scale = Math.min(1, WIDTH / picture.width);
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(picture.width * scale);
  canvas.height = Math.round(picture.height * scale);
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#fff'; // JPG has no transparency
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(picture, 0, 0, canvas.width, canvas.height);
  const blob = await new Promise<Blob | null>((done) => canvas.toBlob(done, 'image/jpeg', 0.85));
  if (!blob) throw new Error('No picture');
  return new File([blob], `${file.name.replace(/\.[^.]+$/, '')}.jpg`, { type: 'image/jpeg' });
}

/** Sends the fields `photo` and `remove_photo`. */
export default function PhotoInput({ current, hint }: { current: string | null; hint: string }) {
  const [chosen, setChosen] = useState<string | null>(null);
  const [removed, setRemoved] = useState(false);
  const [error, setError] = useState('');
  useEffect(() => () => { if (chosen) URL.revokeObjectURL(chosen); }, [chosen]);

  async function onChange(e: React.ChangeEvent<HTMLInputElement>) {
    const input = e.target;
    const file = input.files?.[0];
    setError('');
    if (!file) return setChosen(null);
    try {
      const small = await shrink(file);
      const list = new DataTransfer();
      list.items.add(small);
      input.files = list.files;
      setChosen(URL.createObjectURL(small));
      setRemoved(false);
    } catch {
      input.value = '';
      setChosen(null);
      setError('This photo could not be opened. Use a JPG or PNG file.');
    }
  }

  const shown = chosen ?? (removed ? null : current);
  return (
    <div className="adm-upload full">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {shown ? <img src={shown} alt="Chosen photo" className="adm-upload__view" /> : <span className="adm-upload__view">No photo</span>}
      <div className="stack" style={{ gap: 10 }}>
        <label className="field">{current ? 'Replace photo' : 'Add a photo'}<input className="input" name="photo" type="file" accept="image/jpeg,image/png" onChange={onChange} /><small>{hint}</small></label>
        {current && !chosen && <label className="adm-check"><input type="checkbox" name="remove_photo" checked={removed} onChange={(e) => setRemoved(e.target.checked)} />Remove the photo</label>}
        {error && <p className="error" role="alert" style={{ margin: 0 }}>{error}</p>}
      </div>
    </div>
  );
}
