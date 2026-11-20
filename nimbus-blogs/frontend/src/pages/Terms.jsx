import React, { useEffect } from 'react';
import './Terms.css';

const Terms = () => {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="terms-page">
      <div className="container">
        <h1 className="page-title">Terms of Service</h1>
        
        <section className="content-section">
          <h2>1. Acceptance of Terms</h2>
          <p>By accessing and using Nimbus Blogs, you accept and agree to be bound by the terms and provision of this agreement.</p>
        </section>

        <section className="content-section">
          <h2>2. User Accounts</h2>
          <p>You are responsible for maintaining the confidentiality of your account and password. You agree to accept responsibility for all activities that occur under your account.</p>
        </section>

        <section className="content-section">
          <h2>3. Content Ownership</h2>
          <p>You retain all rights to the content you post on Nimbus Blogs. By posting content, you grant us a non-exclusive license to display, distribute, and promote your content on our platform.</p>
        </section>

        <section className="content-section">
          <h2>4. User Conduct</h2>
          <p>Users must comply with our community guidelines and refrain from posting prohibited content. We reserve the right to remove content or suspend accounts that violate our terms.</p>
        </section>

        <section className="content-section">
          <h2>5. Limitation of Liability</h2>
          <p>Nimbus Blogs is provided "as is" without warranties of any kind. We are not liable for any damages arising from your use of the platform.</p>
        </section>

        <section className="content-section">
          <h2>6. Changes to Terms</h2>
          <p>We reserve the right to modify these terms at any time. Continued use of the platform constitutes acceptance of modified terms.</p>
        </section>
      </div>
    </div>
  );
};

export default Terms;
