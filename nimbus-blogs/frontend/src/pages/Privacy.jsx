import React, { useEffect } from 'react';
import './Privacy.css';

const Privacy = () => {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="privacy-page">
      <div className="container">
        <h1 className="page-title">Privacy Policy</h1>
        
        <section className="content-section">
          <h2>Information We Collect</h2>
          <p>We collect information you provide directly to us, including your name, email address, username, and any content you create on our platform.</p>
        </section>

        <section className="content-section">
          <h2>How We Use Your Information</h2>
          <p>We use the information we collect to:</p>
          <ul>
            <li>Provide, maintain, and improve our services</li>
            <li>Send you technical notices and support messages</li>
            <li>Respond to your comments and questions</li>
            <li>Monitor and analyze trends and usage</li>
            <li>Protect against fraudulent or illegal activity</li>
          </ul>
        </section>

        <section className="content-section">
          <h2>Information Sharing</h2>
          <p>We do not sell your personal information. We may share your information only in the following circumstances:</p>
          <ul>
            <li>With your consent</li>
            <li>To comply with legal obligations</li>
            <li>To protect our rights and safety</li>
          </ul>
        </section>

        <section className="content-section">
          <h2>Data Security</h2>
          <p>We implement appropriate security measures to protect your personal information from unauthorized access, alteration, or destruction.</p>
        </section>

        <section className="content-section">
          <h2>Your Rights</h2>
          <p>You have the right to access, update, or delete your personal information at any time through your account settings.</p>
        </section>

        <section className="content-section">
          <h2>Contact Us</h2>
          <p>If you have any questions about this Privacy Policy, please contact us at privacy@nimbusblogs.com</p>
        </section>
      </div>
    </div>
  );
};

export default Privacy;
