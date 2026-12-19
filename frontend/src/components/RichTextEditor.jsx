import { useEffect } from 'react';
import { EditorContent, useEditor } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Link from '@tiptap/extension-link';
import Placeholder from '@tiptap/extension-placeholder';

export default function RichTextEditor({ value, onChange, placeholder = 'Write a reply…', className = '' }) {
  const editor = useEditor({
    extensions: [
      StarterKit,
      Link.configure({ openOnClick: false, autolink: true, linkOnPaste: true }),
      Placeholder.configure({ placeholder })
    ],
    content: value || '',
    editorProps: { attributes: { class: 'rich-editor-content', 'aria-label': placeholder } },
    onUpdate: ({ editor: currentEditor }) => onChange(currentEditor.getHTML())
  });

  useEffect(() => {
    if (editor && value !== editor.getHTML()) editor.commands.setContent(value || '', { emitUpdate: false });
  }, [editor, value]);

  const toggle = (action) => editor?.chain().focus()[action]().run();
  const button = (label, action, active) => <button key={label} type="button" aria-label={label} aria-pressed={active} className={active ? 'is-active' : ''} onClick={() => toggle(action)}>{label}</button>;
  return (
    <div className={`rich-editor ${className}`}>
      <div className="rich-editor-toolbar" role="toolbar" aria-label="Text formatting">
        {button('Bold', 'toggleBold', editor?.isActive('bold'))}
        {button('Italic', 'toggleItalic', editor?.isActive('italic'))}
        {button('Bullet list', 'toggleBulletList', editor?.isActive('bulletList'))}
        {button('Numbered list', 'toggleOrderedList', editor?.isActive('orderedList'))}
        {button('Quote', 'toggleBlockquote', editor?.isActive('blockquote'))}
        {button('Undo', 'undo', false)}
        {button('Redo', 'redo', false)}
      </div>
      <EditorContent editor={editor} />
    </div>
  );
}
