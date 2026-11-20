import React from 'react';
import {
  FacebookIcon,
  LinkedinIcon,
  WhatsappIcon,
  EmailIcon,
} from 'react-share';
import './ShareButtons.css';

// ✅ NEW: Custom X (Twitter) Icon Component
const XIcon = ({ size = 40 }) => {
  return (
    <div 
      className="x-icon-wrapper" 
      style={{ 
        width: size, 
        height: size, 
        borderRadius: '50%', 
        backgroundColor: '#000000',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        cursor: 'pointer',
        transition: 'all 0.3s ease'
      }}
    >
      <svg 
        viewBox="0 0 24 24" 
        width={size * 0.5} 
        height={size * 0.5} 
        fill="white"
        style={{ display: 'block' }}
      >
        <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
      </svg>
    </div>
  );
};

const ShareButtons = ({ url, title, description }) => {
  const shareUrl = url || window.location.href;

  // Handle share button clicks - opens in new tab
  const handleShare = (platform) => {
    let shareLink = '';
    
    switch(platform) {
      case 'facebook':
        shareLink = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`;
        break;
      case 'twitter':
        shareLink = `https://twitter.com/intent/tweet?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(title)}`;
        break;
      case 'linkedin':
        shareLink = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(shareUrl)}`;
        break;
      case 'whatsapp':
        shareLink = `https://wa.me/?text=${encodeURIComponent(title + ' ' + shareUrl)}`;
        break;
      case 'email':
        shareLink = `mailto:?subject=${encodeURIComponent(title)}&body=${encodeURIComponent(description + '\n\n' + shareUrl)}`;
        break;
      default:
        return;
    }
    
    window.open(shareLink, '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="share-buttons">
      <h4>Share this post</h4>
      <div className="share-buttons-grid">
        <button 
          onClick={() => handleShare('facebook')}
          className="share-icon-button"
          aria-label="Share on Facebook"
        >
          <FacebookIcon size={40} round />
        </button>

        <button 
          onClick={() => handleShare('twitter')}
          className="share-icon-button x-button"
          aria-label="Share on X (formerly Twitter)"
        >
          <XIcon size={40} /> {/* ✅ UPDATED: Custom X icon */}
        </button>

        <button 
          onClick={() => handleShare('linkedin')}
          className="share-icon-button"
          aria-label="Share on LinkedIn"
        >
          <LinkedinIcon size={40} round />
        </button>

        <button 
          onClick={() => handleShare('whatsapp')}
          className="share-icon-button"
          aria-label="Share on WhatsApp"
        >
          <WhatsappIcon size={40} round />
        </button>

        <button 
          onClick={() => handleShare('email')}
          className="share-icon-button"
          aria-label="Share via Email"
        >
          <EmailIcon size={40} round />
        </button>
      </div>
    </div>
  );
};

export default ShareButtons;
