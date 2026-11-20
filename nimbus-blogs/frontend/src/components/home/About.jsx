import React from 'react';
import { motion } from 'framer-motion';
import './About.css';


const About = () => {
  return (
    <section id="about" className="about-section section">
      <div className="container">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <h2 className="section-title">About Nimbus Blogs</h2>
          <div className="about-content">
            <div className="about-text">
              <h3>Our Mission</h3>
              <p>
                Nimbus Blogs was created to empower developers and tech enthusiasts to share 
                their knowledge, innovations, and insights with a global community. We believe 
                that technology advances through collaboration, and our mission is to make 
                technical publishing accessible, beautiful, and rewarding.
              </p>
              
              <h3>Why Choose Nimbus?</h3>
              <p>
                Unlike other blogging platforms, Nimbus is built specifically for the tech 
                community. Our clean interface supports code syntax highlighting, while our community features help you connect with fellow 
                developers and tech enthusiasts.
              </p>
              
              <h3>Join Our Community</h3>
              <p>
                Whether you're a seasoned developer or just starting your coding journey, Nimbus 
                Blogs welcomes you. Share your tutorials, document your projects, discuss the 
                latest tech trends, and be part of a vibrant community that values innovation 
                and knowledge sharing.
              </p>
            </div>
            
            <div className="about-image">
              <img 
                src="https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=800" 
                alt="Developer collaboration" 
                loading="lazy"
              />
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};


export default About;
