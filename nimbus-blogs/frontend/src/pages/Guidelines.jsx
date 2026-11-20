import React, { useEffect } from 'react';
import './Guidelines.css';

const Guidelines = () => {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="guidelines-page">
      <div className="container">
        <h1 className="page-title">Writing Guidelines</h1>
        
        <section className="content-section">
          <h2>Content Quality</h2>
          <p>We encourage original, high-quality content that provides value to readers. Your posts should be well-written, properly formatted, and free from grammatical errors.</p>
          
          <h3>Best Practices</h3>
          <ul>
            <li>Write clear and engaging titles</li>
            <li>Use proper formatting with headings and paragraphs</li>
            <li>Include relevant images or media</li>
            <li>Proofread before publishing</li>
            <li>Cite sources when necessary</li>
          </ul>
        </section>

        <section className="content-section">
          <h2>Prohibited Content</h2>
          <p>The following types of content are not allowed on Nimbus Blogs:</p>
          <ul>
            <li>Hate speech or discriminatory content</li>
            <li>Spam or misleading information</li>
            <li>Plagiarized content</li>
            <li>Illegal or harmful content</li>
            <li>Excessive self-promotion</li>
          </ul>
        </section>

        <section className="content-section">
          <h2>Formatting Tips</h2>
          <p>Use markdown to format your posts effectively. Here are some tips:</p>
          <ul>
            <li>Use headings (H2, H3) to structure your content</li>
            <li>Add bullet points or numbered lists for clarity</li>
            <li>Include code blocks for technical content</li>
            <li>Add images to break up text and illustrate points</li>
          </ul>
        </section>
      </div>
    </div>
  );
};

export default Guidelines;
