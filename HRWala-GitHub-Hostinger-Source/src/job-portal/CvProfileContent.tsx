/** Format extracted plain text without changing the saved CV fields. */
export default function CvProfileContent({ text, title }: { text: string; title: string }) {
  const lines = text.split(/\r?\n/).flatMap(line => line.split(/\s*\|\s*(?=[•●▪◦]\s*)/)).map(line => line.trim()).filter(Boolean);
  const bullet = /^(?:[•●▪◦*\-]\s*|\d+[.)]\s+)/;
  const blocks: Array<{ list: boolean; values: string[] }> = [];
  for (const line of lines) {
    const isBullet = bullet.test(line);
    const previous = blocks.at(-1);
    if (isBullet && previous?.list) previous.values.push(line.replace(bullet, ''));
    else if (!isBullet && previous?.list && !line.includes('|')) previous.values[previous.values.length - 1] += ' ' + line;
    else blocks.push({ list: isBullet, values: [isBullet ? line.replace(bullet, '') : line] });
  }
  return <div className={`candidate-cv-copy${/competenc/i.test(title) ? ' is-competencies' : ''}`}>
    {blocks.map((block, index) => block.list
      ? <ul key={index}>{block.values.map((value, i) => <li key={i}>{value}</li>)}</ul>
      : block.values.map((value, i) => {
        const parts = value.split(/\s*\|\s*/).filter(Boolean);
        if (/^early career$/i.test(title) && parts.length >= 3) return <div className="candidate-cv-career" key={`${index}-${i}`}><div><h3>{parts[0]}</h3><p>{parts.slice(1, -1).join(' · ')}</p></div><span>{parts.at(-1)}</span></div>;
        return <p key={`${index}-${i}`}>{value}</p>;
      }))}
  </div>;
}
