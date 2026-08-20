"use client";

import { useRef, useState, useCallback } from "react";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Image from "@tiptap/extension-image";
import Placeholder from "@tiptap/extension-placeholder";
import {
  TextB,
  TextItalic,
  TextHTwo,
  TextHThree,
  ListBullets,
  ListNumbers,
  ImageSquare,
  Link as LinkIcon,
  SpinnerGap,
  Quotes,
  Code,
} from "@phosphor-icons/react";

interface RichTextEditorProps {
  value: string;
  onChange: (html: string) => void;
  name?: string;
  placeholder?: string;
}

function ToolbarBtn({
  onClick,
  active = false,
  disabled = false,
  children,
  title,
}: {
  onClick: () => void;
  active?: boolean;
  disabled?: boolean;
  children: React.ReactNode;
  title: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      title={title}
      className={`p-2 rounded-lg transition-all ${
        active
          ? "bg-[#1E67FC] text-white"
          : "text-[#475569] hover:bg-[#F4F7FC] hover:text-[#0F172A]"
      } disabled:opacity-40`}
    >
      {children}
    </button>
  );
}

export default function RichTextEditor({
  value,
  onChange,
  name = "content",
  placeholder = "Write your article here...",
}: RichTextEditorProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [showLinkInput, setShowLinkInput] = useState(false);
  const [linkUrl, setLinkUrl] = useState("");

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3] },
      }),
      Image.configure({
        inline: false,
        allowBase64: true,
      }),
      Placeholder.configure({
        placeholder,
      }),
    ],
    content: value,
    onUpdate: ({ editor: e }) => {
      onChange(e.getHTML());
    },
    editorProps: {
      attributes: {
        class:
          "prose prose-slate max-w-none text-[15px] sm:text-base font-medium text-[#475569] leading-relaxed focus:outline-none min-h-[300px] px-4 py-3",
      },
    },
  });

  const handleImageUpload = useCallback(
    async (file: File) => {
      if (!editor) return;
      setUploading(true);
      try {
        const signRes = await fetch("/api/cloudinary/sign", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ folder: "articles" }),
        });
        if (!signRes.ok) return;

        const { signature, timestamp, folder, cloudName, apiKey } =
          await signRes.json();

        const formData = new FormData();
        formData.append("file", file);
        formData.append("api_key", apiKey);
        formData.append("timestamp", String(timestamp));
        formData.append("signature", signature);
        formData.append("folder", folder);
        formData.append("resource_type", "image");

        const uploadRes = await fetch(
          `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
          { method: "POST", body: formData }
        );
        if (!uploadRes.ok) return;

        const uploaded = await uploadRes.json();
        editor
          .chain()
          .focus()
          .setImage({
            src: uploaded.secure_url as string,
            alt: file.name.replace(/\.[^.]+$/, ""),
          })
          .run();
      } finally {
        setUploading(false);
        if (fileInputRef.current) fileInputRef.current.value = "";
      }
    },
    [editor]
  );

  const addLink = useCallback(() => {
    if (!editor || !linkUrl) return;
    editor
      .chain()
      .focus()
      .extendMarkRange("link")
      .setLink({ href: linkUrl })
      .run();
    setLinkUrl("");
    setShowLinkInput(false);
  }, [editor, linkUrl]);

  if (!editor) return null;

  return (
    <div className="border border-black/15 rounded-[12px] bg-white overflow-hidden focus-within:ring-2 focus-within:ring-[#1E67FC]/30 focus-within:border-[#1E67FC] transition-all">
      {/* Toolbar */}
      <div className="flex items-center gap-0.5 px-3 py-2 border-b border-black/5 bg-[#FAFBFC] flex-wrap">
        <ToolbarBtn
          onClick={() => editor.chain().focus().toggleBold().run()}
          active={editor.isActive("bold")}
          title="Bold"
        >
          <TextB size={16} weight="bold" />
        </ToolbarBtn>
        <ToolbarBtn
          onClick={() => editor.chain().focus().toggleItalic().run()}
          active={editor.isActive("italic")}
          title="Italic"
        >
          <TextItalic size={16} weight="bold" />
        </ToolbarBtn>
        <ToolbarBtn
          onClick={() =>
            editor.chain().focus().toggleHeading({ level: 2 }).run()
          }
          active={editor.isActive("heading", { level: 2 })}
          title="Heading 2"
        >
          <TextHTwo size={16} weight="bold" />
        </ToolbarBtn>
        <ToolbarBtn
          onClick={() =>
            editor.chain().focus().toggleHeading({ level: 3 }).run()
          }
          active={editor.isActive("heading", { level: 3 })}
          title="Heading 3"
        >
          <TextHThree size={16} weight="bold" />
        </ToolbarBtn>

        <div className="w-px h-5 bg-black/10 mx-1" />

        <ToolbarBtn
          onClick={() => editor.chain().focus().toggleBulletList().run()}
          active={editor.isActive("bulletList")}
          title="Bullet List"
        >
          <ListBullets size={16} weight="bold" />
        </ToolbarBtn>
        <ToolbarBtn
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
          active={editor.isActive("orderedList")}
          title="Numbered List"
        >
          <ListNumbers size={16} weight="bold" />
        </ToolbarBtn>
        <ToolbarBtn
          onClick={() => editor.chain().focus().toggleBlockquote().run()}
          active={editor.isActive("blockquote")}
          title="Quote"
        >
          <Quotes size={16} weight="bold" />
        </ToolbarBtn>
        <ToolbarBtn
          onClick={() => editor.chain().focus().toggleCodeBlock().run()}
          active={editor.isActive("codeBlock")}
          title="Code Block"
        >
          <Code size={16} weight="bold" />
        </ToolbarBtn>

        <div className="w-px h-5 bg-black/10 mx-1" />

        <ToolbarBtn
          onClick={() => setShowLinkInput(!showLinkInput)}
          active={editor.isActive("link")}
          title="Add Link"
        >
          <LinkIcon size={16} weight="bold" />
        </ToolbarBtn>
        <ToolbarBtn
          onClick={() => fileInputRef.current?.click()}
          disabled={uploading}
          title="Insert Image"
        >
          {uploading ? (
            <SpinnerGap size={16} weight="bold" className="animate-spin" />
          ) : (
            <ImageSquare size={16} weight="bold" />
          )}
        </ToolbarBtn>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) handleImageUpload(file);
          }}
        />
      </div>

      {/* Link input */}
      {showLinkInput && (
        <div className="flex items-center gap-2 px-3 py-2 bg-[#F4F7FC] border-b border-black/5">
          <input
            type="url"
            value={linkUrl}
            onChange={(e) => setLinkUrl(e.target.value)}
            placeholder="https://example.com"
            className="flex-1 px-3 py-1.5 text-sm border border-black/10 rounded-lg focus:outline-none focus:border-[#1E67FC] font-medium"
            onKeyDown={(e) => {
              if (e.key === "Enter") addLink();
            }}
          />
          <button
            type="button"
            onClick={addLink}
            className="px-3 py-1.5 text-xs font-bold bg-[#1E67FC] text-white rounded-lg hover:bg-[#0F53D6] transition-colors"
          >
            Add
          </button>
          <button
            type="button"
            onClick={() => {
              setShowLinkInput(false);
              setLinkUrl("");
            }}
            className="px-3 py-1.5 text-xs font-bold text-[#475569] hover:bg-black/5 rounded-lg transition-colors"
          >
            Cancel
          </button>
        </div>
      )}

      {/* Editor */}
      <EditorContent editor={editor} className="tiptap" />

      {/* Hidden input for form submission */}
      <input type="hidden" name={name} value={editor.getHTML()} />
    </div>
  );
}