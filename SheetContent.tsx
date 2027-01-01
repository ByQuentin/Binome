import type { ReactNode } from 'react';

function decodeEntities(value:string):string {
  return value
    .replace(/&#x([0-9a-f]+);/gi,(_,hex:string)=>String.fromCodePoint(parseInt(hex,16)))
    .replace(/&#(\d+);/g,(_,decimal:string)=>String.fromCodePoint(parseInt(decimal,10)))
    .replace(/&nbsp;/gi,' ')
    .replace(/&amp;/gi,'&')
    .replace(/&lt;/gi,'<')
    .replace(/&gt;/gi,'>')
    .replace(/&quot;/gi,'"')
    .replace(/&apos;/gi,"'");
}

function inline(text:string):ReactNode[] {
  const decoded = decodeEntities(text);
  const parts = decoded.split(/(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`)/g);
  return parts.map((part,index) => {
    if(part.startsWith('**') && part.endsWith('**')) return <strong key={index}>{part.slice(2,-2)}</strong>;
    if(part.startsWith('*') && part.endsWith('*')) return <em key={index}>{part.slice(1,-1)}</em>;
    if(part.startsWith('`') && part.endsWith('`')) return <code key={index}>{part.slice(1,-1)}</code>;
    return part;
  });
}

function renderBlock(block:string,key:string):ReactNode {
  const lines = block.split('\n').map(line=>line.trim()).filter(Boolean);
  if(!lines.length) return null;

  const heading = lines[0].match(/^(#{1,3})\s+(.+)$/);
  if(heading) {
    const rest = lines.slice(1).join('\n').trim();
    const title = inline(heading[2]);
    const headingNode = heading[1].length === 3
      ? <h3 key={key}>{title}</h3>
      : <h2 key={key}>{title}</h2>;
    return rest
      ? <>{headingNode}{renderBlock(rest, key+'-content')}</>
      : headingNode;
  }

  if(lines.every(line=>/^[-*•]\s+/.test(line))) {
    return <ul key={key}>{lines.map((line,i)=><li key={i}>{inline(line.replace(/^[-*•]\s+/,''))}</li>)}</ul>;
  }
  if(lines.every(line=>/^\d+[.)]\s+/.test(line))) {
    return <ol key={key}>{lines.map((line,i)=><li key={i}>{inline(line.replace(/^\d+[.)]\s+/,''))}</li>)}</ol>;
  }
  if(lines.every(line=>/^>\s?/.test(line))) {
    return <aside className="sheet-callout" key={key}><span>À RETENIR</span><div>{lines.map((line,i)=><p key={i}>{inline(line.replace(/^>\s?/,''))}</p>)}</div></aside>;
  }
  return <p key={key}>{lines.map((line,i)=><span key={i}>{i>0&&<br/>}{inline(line)}</span>)}</p>;
}

export default function SheetContent({body,className=''}:{body:string[];className?:string}) {
  const source = decodeEntities(body.join('\n\n')).replace(/\r\n?/g,'\n').trim();
  if(!source) return <div className={`sheet-rich-content ${className}`} />;
  const blocks = source.split(/\n\s*\n/).map(part=>part.trim()).filter(Boolean);
  return <div className={`sheet-rich-content ${className}`}>
    {blocks.map((block,index)=>renderBlock(block,String(index)))}
  </div>;
}
