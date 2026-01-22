import React from 'react';
import ReactMarkdown from 'react-markdown';

export const PdfTemplate = ({ messages, userLabel, logoSrc }) => {
    return (
        <div
            id="pdf-template"
            style={{
                width: '210mm', // A4 width
                padding: '5mm 20mm 20mm 20mm', // Reduced top padding to 5mm
                backgroundColor: 'white',
                color: 'black',
                fontFamily: 'Helvetica, Arial, sans-serif'
            }}
        >
            {/* Header */}
            <div style={{ borderBottom: '1px solid #e2e8f0', paddingBottom: '15px', marginBottom: '20px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                        <h1 style={{ fontSize: '24px', fontWeight: 'bold', margin: '0 0 5px 0' }}>Chat Transcript</h1>
                        <p style={{ fontSize: '12px', color: '#64748b' }}>
                            Generated on: {new Date().toLocaleString()}
                        </p>
                        <p style={{ fontSize: '12px', color: '#64748b' }}>
                            User: {userLabel}
                        </p>
                    </div>
                    <img src={logoSrc || "/AskIT.png"} alt="Logo" style={{ width: '50px', height: 'auto' }} />
                </div>
            </div>

            {/* Messages */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                {messages.map((msg, index) => {
                    const isUser = msg.sender === 'user';
                    return (
                        <div key={index} style={{
                            display: 'flex',
                            flexDirection: 'column',
                            width: '100%',
                            borderBottom: '1px solid #eee',
                            paddingBottom: '15px'
                        }}>
                            {/* Sender Label */}
                            <div style={{
                                fontSize: '11px',
                                fontWeight: 'bold',
                                marginBottom: '5px',
                                color: isUser ? '#2563eb' : '#475569' // Blue for User, Gray for Asv
                            }}>
                                {isUser ? 'User' : 'Asv (AI)'}
                            </div>

                            {/* Message Content - No Bubble, just text */}
                            <div style={{
                                fontSize: '10px', // Monospace-like size
                                lineHeight: '1.6',
                                color: '#000000'
                            }}>
                                <ReactMarkdown
                                    components={{
                                        // Code Block
                                        code({ node, inline, className, children, ...props }) {
                                            const match = /language-(\w+)/.exec(className || '');
                                            return !inline ? (
                                                <span style={{
                                                    display: 'block',
                                                    backgroundColor: '#f1f5f9', // Light gray background for print contrast
                                                    color: '#0f172a',
                                                    padding: '10px',
                                                    borderRadius: '4px',
                                                    margin: '8px 0',
                                                    border: '1px solid #e2e8f0',
                                                    overflowX: 'hidden'
                                                }}>
                                                    <code
                                                        style={{
                                                            fontFamily: 'Courier New, Courier, monospace',
                                                            fontSize: '9px',
                                                            whiteSpace: 'pre-wrap',
                                                            wordBreak: 'break-all',
                                                            display: 'block'
                                                        }}
                                                        {...props}
                                                    >
                                                        {children}
                                                    </code>
                                                </span>
                                            ) : (
                                                <code
                                                    style={{
                                                        fontFamily: 'Courier New, Courier, monospace',
                                                        backgroundColor: '#f1f5f9',
                                                        padding: '2px 4px',
                                                        borderRadius: '3px',
                                                        fontSize: '10px',
                                                        border: '1px solid #e2e8f0'
                                                    }}
                                                    {...props}
                                                >
                                                    {children}
                                                </code>
                                            );
                                        },
                                        // Paragraph
                                        p({ children }) {
                                            return <p style={{ margin: '0 0 8px 0' }}>{children}</p>;
                                        },
                                        // Bold
                                        strong({ children }) {
                                            return <strong style={{ fontWeight: 'bold' }}>{children}</strong>;
                                        },
                                        // Lists
                                        ul({ children }) {
                                            return <ul style={{ margin: '5px 0', paddingLeft: '20px', listStyleType: 'disc' }}>{children}</ul>;
                                        },
                                        ol({ children }) {
                                            return <ol style={{ margin: '5px 0', paddingLeft: '20px', listStyleType: 'decimal' }}>{children}</ol>;
                                        },
                                        li({ children }) {
                                            return <li style={{ marginBottom: '4px' }}>{children}</li>;
                                        },
                                        // Tables
                                        table({ children }) {
                                            return (
                                                <div style={{ overflow: 'hidden', margin: '10px 0', border: '1px solid #e2e8f0' }}>
                                                    <table style={{ borderCollapse: 'collapse', width: '100%' }}>{children}</table>
                                                </div>
                                            );
                                        },
                                        th({ children }) {
                                            return <th style={{ borderBottom: '1px solid #e2e8f0', backgroundColor: '#f8fafc', padding: '6px', textAlign: 'left', fontWeight: 'bold', fontSize: '10px' }}>{children}</th>;
                                        },
                                        td({ children }) {
                                            return <td style={{ borderBottom: '1px solid #e2e8f0', padding: '6px', fontSize: '10px' }}>{children}</td>;
                                        }
                                    }}
                                >
                                    {msg.text || ''}
                                </ReactMarkdown>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};
