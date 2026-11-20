import React, { useMemo, useEffect } from 'react';
import ReactQuill from 'react-quill-new'; // Updated import
import 'react-quill-new/dist/quill.snow.css'; // Updated CSS import
import './PostEditor.css';

const PostEditor = ({ value, onChange }) => {
  const modules = useMemo(
    () => ({
      toolbar: {
        container: [
          [{ header: [1, 2, 3, false] }],
          ['bold', 'italic', 'underline', 'strike'],
          [{ list: 'ordered' }, { list: 'bullet' }],
          [{ indent: '-1' }, { indent: '+1' }],
          ['blockquote', 'code-block'],
          [{ align: '' }, { align: 'center' }, { align: 'right' }, { align: 'justify' }],
          ['link', 'image', 'video'],
          ['clean'],
        ],
      },
      clipboard: {
        matchVisual: false,
      },
    }),
    []
  );

  const formats = [
    'header',
    'bold',
    'italic',
    'underline',
    'strike',
    'list',
    'indent',
    'blockquote',
    'code-block',
    'align',
    'link',
    'image',
    'video',
  ];

  // Add tooltips to toolbar buttons after component mounts
  useEffect(() => {
    const addTooltips = () => {
      const tooltips = {
        '.ql-header': 'Heading',
        '.ql-bold': 'Bold',
        '.ql-italic': 'Italic',
        '.ql-underline': 'Underline',
        '.ql-strike': 'Strikethrough',
        '.ql-list[value="ordered"]': 'Numbered List',
        '.ql-list[value="bullet"]': 'Bullet List',
        '.ql-indent[value="-1"]': 'Decrease Indent',
        '.ql-indent[value="+1"]': 'Increase Indent',
        '.ql-blockquote': 'Blockquote',
        '.ql-code-block': 'Code Block',
        '.ql-align[value=""]': 'Align Left',
        '.ql-align[value="center"]': 'Align Center',
        '.ql-align[value="right"]': 'Align Right',
        '.ql-align[value="justify"]': 'Justify',
        '.ql-link': 'Insert Link',
        '.ql-image': 'Insert Image',
        '.ql-video': 'Insert Video',
        '.ql-clean': 'Clear Formatting',
      };

      Object.entries(tooltips).forEach(([selector, title]) => {
        const buttons = document.querySelectorAll(`.ql-toolbar ${selector}`);
        buttons.forEach((button) => {
          button.setAttribute('title', title);
          button.setAttribute('aria-label', title);
        });
      });
    };

    const timer = setTimeout(addTooltips, 100); // Add slight delay to ensure Quill toolbar is fully rendered
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="post-editor">
      <ReactQuill
        theme="snow"
        value={value}
        onChange={onChange}
        modules={modules}
        formats={formats}
        placeholder="Tell your story..."
      />
    </div>
  );
};

export default PostEditor;
