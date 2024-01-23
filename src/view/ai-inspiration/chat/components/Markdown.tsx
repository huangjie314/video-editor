import { marked } from 'marked';
import React from 'react';


interface MarkdownProps {
    content: string
}

export const Markdown: React.FC<MarkdownProps> = ({ content }) => {
    const result = marked.parse(content)
    return (
        <div className="text-wrap leading-relaxed break-words" dangerouslySetInnerHTML={{ __html: result }}></div>
    )
}