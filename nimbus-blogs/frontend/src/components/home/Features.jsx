import React from 'react';
import { motion } from 'framer-motion';
import { 
  FaPenFancy, 
  FaStar, 
  FaUserFriends, 
  FaBookmark, 
  FaSearch, 
  FaMoon,
  FaShareAlt,
  FaChartLine,
  FaRobot // ✅ New icon for AI ChatBot
} from 'react-icons/fa';
import './Features.css';



const Features = () => {
  const features = [
    {
      icon: <FaPenFancy />,
      title: 'Rich Text Editor',
      description: 'Create beautiful posts with our intuitive editor that supports formatting, images, and code blocks.',
    },
    {
      icon: <FaStar />,
      title: 'Star System',
      description: 'Show appreciation for great content with our unique star feature.',
    },
    {
      icon: <FaUserFriends />,
      title: 'Follow Authors',
      description: 'Build connections by following your favorite writers and staying updated with their latest posts.',
    },
    {
      icon: <FaBookmark />,
      title: 'Save for Later',
      description: 'Bookmark articles to read later and organize your reading list effortlessly.',
    },
    {
      icon: <FaSearch />,
      title: 'Smart Search',
      description: 'Find exactly what you\'re looking for with powerful search and filtering by categories and tags.',
    },
    {
      icon: <FaMoon />,
      title: 'Dark Mode',
      description: 'Easy on the eyes with our beautiful dark mode that adapts to your preference.',
    },
    {
      icon: <FaShareAlt />,
      title: 'Social Sharing',
      description: 'Share great content across all major social platforms with just one click.',
    },
    {
      icon: <FaChartLine />,
      title: 'Reading Analytics',
      description: 'Track reading time, progress bars, and engagement metrics for better insights.',
    },
    {
      icon: <FaRobot />, // ✅ AI ChatBot card
      title: 'AI ChatBot',
      description: 'Get instant help and answers with our intelligent AI assistant powered by Google Gemini.',
    },
  ];



  return (
    <section id="features" className="features-section section">
      <div className="container">
        <h2 className="section-title">Powerful Features</h2>
        <p className="section-subtitle">
          Everything you need to create, share, and discover amazing content
        </p>
        
        <div className="features-grid">
          {features.map((feature, index) => (
            <motion.div
              key={index}
              className="feature-card"
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1, duration: 0.5 }}
            >
              <div className="feature-icon">{feature.icon}</div>
              <h3>{feature.title}</h3>
              <p>{feature.description}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};



export default Features;
