import type { ReactNode } from 'react';

function inline(text:string):ReactNode[] {
  const parts = text.split(/(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`)/g);
  return parts.map((part,index) => {
    if(part.startsWith('**') && part.endsWith('**')) return <strong key={index}>{part.slice(2,-2)}</strong>;
    if(part.startsWith('*') && part.endsWith('*')) return <em key={index}>{part.slice(1,-1)}</em>;
    if(part.startsWith('`') && part.endsWith('`')) return <code key={index}>{part.slice(1,-1)}</code>;
    return part;
  });
}

export default function SheetContent({body,className=''}:{body:string[];className?:string}) {
  const source = body.join('\n\n').trim();
  if(!source) return <div className={`sheet-rich-content ${className}`} />;
  const blocks = source.split(/\n\s*\n/).map(part=>part.trim()).filter(Boolean);
  return <div className={`sheet-rich-content ${className}`}>
    {blocks.map((block,index) => {
      const lines = block.split('\n').map(line=>line.trim()).filter(Boolean);
      if(lines.every(line=>/^[-*•]\s+/.test(line))) return <ul key={index}>{lines.map((line,i)=><li key={i}>{inline(line.replace(/^[-*•]\s+/,''))}</li>)}</ul>;
      if(lines.every(line=>/^\d+[.)]\s+/.test(line))) return <ol key={index}>{lines.map((line,i)=><li key={i}>{inline(line.replace(/^\d+[.)]\s+/,''))}</li>)}</ol>;
      if(lines.every(line=>/^>\s?/.test(line))) return <aside className="sheet-callout" key={index}><span>À RETENIR</span><div>{lines.map((line,i)=><p key={i}>{inline(line.replace(/^>\s?/,''))}</p>)}</div></aside>;
      if(/^###\s+/.test(lines[0])) return <h3 key={index}>{inline(lines[0].replace(/^###\s+/,''))}{lines.length>1&&<small>{lines.slice(1).map(line=>inline(line))}</small>}</h3>;
      if(/^##\s+/.test(lines[0])) return <h2 key={index}>{inline(lines[0].replace(/^##\s+/,''))}{lines.length>1&&<small>{lines.slice(1).map(line=>inline(line))}</small>}</h2>;
      return <p key={index}>{lines.map((line,i)=><span key={i}>{i>0&&<br/>}{inline(line)}</span>)}</p>;
    })}
  </div>;
}
