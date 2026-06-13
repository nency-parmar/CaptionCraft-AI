import React, { useState, useRef, useEffect } from 'react';
import { Upload, Sparkles, Copy, Download, Image as ImageIcon, Wand2, Star, Check, Menu, X, RefreshCw } from 'lucide-react';
import API from './api';
import './App.css';

function App() {
  const [image, setImage] = useState(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [captions, setCaptions] = useState([]);
  const [copiedId, setCopiedId] = useState(null);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('home');
  const [savedHistory, setSavedHistory] = useState([]);
  const [selectedFile, setSelectedFile] = useState(null);
  const fileInputRef = useRef(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleImageUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      console.error('Unsupported file type:', file.type);
      alert('Please upload an image file.');
      return;
    }

    if (image) {
      URL.revokeObjectURL(image);
    }

    const url = URL.createObjectURL(file);
    setSelectedFile(file);
    setImage(url);
    setCaptions([]);
    console.log('Image selected:', { name: file.name, type: file.type, size: file.size });
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];

    if (!file || !file.type.startsWith('image/')) {
      console.error('Dropped file is not an image');
      return;
    }

    if (image) {
      URL.revokeObjectURL(image);
    }

    const url = URL.createObjectURL(file);
    setSelectedFile(file);
    setImage(url);
    setCaptions([]);

    if (fileInputRef.current) {
      const dataTransfer = new DataTransfer();
      dataTransfer.items.add(file);
      fileInputRef.current.files = dataTransfer.files;
    }

    console.log('Image dropped:', { name: file.name, type: file.type, size: file.size });
  };

  const handleGenerate = async () => {
    const file = selectedFile || fileInputRef.current?.files?.[0];

    if (!file) {
      console.error('No image file selected for caption generation.');
      alert('Please upload an image first.');
      return;
    }

    setIsGenerating(true);
    setCaptions([]);

    try {
      const formData = new FormData();
      formData.append('file', file, file.name);

      console.log('Sending request to backend:', { name: file.name, type: file.type, size: file.size });

      const res = await API.post('/generate-caption/', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      console.log('Backend response:', res.data);

      const formattedCaptions = (res.data.captions || []).map((text, index) => ({
        id: index + 1,
        text,
        tags: '#ai #caption #cnn #lstm',
        emoji: '✨',
      }));

      setCaptions(formattedCaptions);
    } catch (err) {
      console.error('Caption generation failed:', err);
      console.error('Error response data:', err.response?.data);
      alert(err.response?.data?.detail || 'Failed to generate captions. Please try again.');
    } finally {
      setIsGenerating(false);
    }
  };

  const copyToClipboard = (text, id) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  useEffect(() => {
    return () => {
      if (image) {
        URL.revokeObjectURL(image);
      }
    };
  }, [image]);

  const handleSaveCaption = (captionObj) => {
    // Check if already saved
    if (savedHistory.some(history => history.id === captionObj.id)) return;

    setSavedHistory(prev => [{
      ...captionObj,
      savedImage: image,
      savedAt: new Date().toLocaleTimeString()
    }, ...prev]);
  };

  const navItems = [
    { id: 'home', label: 'Home' },
    { id: 'about', label: 'About' },
    { id: 'history', label: 'History' },
    { id: 'services', label: 'Our Services' },
    { id: 'contact', label: 'Contact' }
  ];

  // Optional: Intersection Observer to update active nav link on scroll
  useEffect(() => {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          setActiveSection(entry.target.id);
        }
      });
    }, { threshold: 0.5 });

    navItems.forEach(item => {
      const element = document.getElementById(item.id);
      if (element) observer.observe(element);
    });

    return () => observer.disconnect();
  }, []);

  const scrollToSection = (id) => {
    setIsMobileMenuOpen(false);
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <>
      <nav className="navbar">
        <div className="logo cursor-pointer" onClick={() => scrollToSection('home')}>
          <Wand2 size={24} color="var(--accent-purple)" />
          CaptionCraft<span className="gradient-text">AI</span>
        </div>

        {/* Desktop & Mobile Links */}
        <ul className={`nav-links ${isMobileMenuOpen ? 'mobile-open' : ''}`}>
          {navItems.map(item => (
            <li key={item.id}>
              <a
                href={`#${item.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  scrollToSection(item.id);
                }}
                style={{ color: activeSection === item.id ? 'var(--accent-purple)' : 'inherit' }}
              >
                {item.label}
              </a>
            </li>
          ))}
        </ul>

        {/* Mobile Menu Toggle */}
        <button
          className="mobile-menu-btn"
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
        >
          {isMobileMenuOpen ? <X size={28} /> : <Menu size={28} />}
        </button>
      </nav>

      <main>
        {/* Home Section */}
        <section id="home">
          <div className="hero-content">
            <h1 className="section-title">
              <Wand2 className="inline-icon" size={40} color="var(--accent-purple)" style={{ marginRight: '10px', verticalAlign: 'middle' }} />
              <span className="gradient-text">CaptionCraft AI</span>
            </h1>
            <p className="hero-subtitle">Generate perfect captions instantly utilizing advanced CNN & LSTM models.</p>

            <div className="interaction-card glass-panel">
              <div className="action-row">
                <div
                  className={`upload-area ${image ? 'has-image' : ''} ${isDragging ? 'dragging' : ''}`}
                  onClick={() => fileInputRef.current?.click()}
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                >
                  {image ? (
                    <img src={image} alt="Uploaded" className="uploaded-preview" />
                  ) : (
                    <>
                      <Upload size={32} color="var(--accent-purple)" style={{ margin: '0 auto' }} />
                      <p className="upload-text">Click to browse or drag image here</p>
                      <p className="upload-hint">JPG, PNG or HEIC (max 10MB)</p>
                    </>
                  )}
                  <input
                    type="file"
                    className="hidden-input"
                    ref={fileInputRef}
                    onChange={handleImageUpload}
                    accept="image/*"
                  />
                </div>

                <div style={{ display: 'flex', gap: '15px', alignSelf: 'center' }}>
                  {image && !isGenerating && (
                    <button
                      className="btn-secondary"
                      onClick={(e) => {
                        e.stopPropagation();
                        if (image) URL.revokeObjectURL(image);
                        setImage(null);
                        setSelectedFile(null);
                        setCaptions([]);
                        if (fileInputRef.current) fileInputRef.current.value = null;
                      }}
                      style={{ height: 'self-start' }}
                    >
                      <RefreshCw size={20} /> Reupload
                    </button>
                  )}
                  <button
                    className="btn-primary"
                    onClick={handleGenerate}
                    disabled={!image || isGenerating}
                    style={{ opacity: (!image || isGenerating) ? 0.7 : 1, height: 'self-start' }}
                  >
                    {isGenerating ? (
                      <><span className="loader"></span> Generating...</>
                    ) : (
                      <><Sparkles size={20} /> Generate Captions</>
                    )}
                  </button>
                </div>
              </div>

              {captions.length > 0 && (
                <div className="results-wrapper">
                  <h3 className="results-header">
                    <Star size={20} fill="var(--accent-purple)" /> Generated Captions
                  </h3>
                  <div className="captions-grid">
                    {captions.map((cap) => (
                      <div key={cap.id} className="caption-card">
                        <div>
                          <p className="caption-text">{cap.text}</p>
                          <p className="hashtags">{cap.tags}</p>
                        </div>
                        <div className="card-footer">
                          <span className="format-hint">CNN + LSTM Output</span>
                          <div className="card-actions">
                            <button
                              className="icon-btn"
                              onClick={() => copyToClipboard(cap.text + ' ' + cap.tags, cap.id)}
                            >
                              {copiedId === cap.id ? <Check size={16} color="green" /> : <Copy size={16} />}
                              {copiedId === cap.id ? 'Copied' : 'Copy'}
                            </button>
                            <button
                              className="icon-btn"
                              onClick={() => handleSaveCaption(cap)}
                              style={{
                                color: savedHistory.some(h => h.id === cap.id) ? 'var(--accent-purple)' : 'inherit',
                                borderColor: savedHistory.some(h => h.id === cap.id) ? 'var(--accent-purple)' : 'var(--glass-border)'
                              }}
                            >
                              {savedHistory.some(h => h.id === cap.id) ? <Check size={16} /> : <Download size={16} />}
                              {savedHistory.some(h => h.id === cap.id) ? 'Saved' : 'Save'}
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* About Section */}
        <section id="about">
          <h1 className="section-title gradient-text">About Project</h1>
          <div className="interaction-card glass-panel generic-content">
            <p>CaptionCraft AI integrates deep learning architectures combining Convolutional Neural Networks (CNNs) for image feature extraction, and Long Short-Term Memory (LSTM) networks for precise and context-aware natural language caption generation. Designed with a sleek, aesthetic user interface to make AI accessible.</p>
          </div>
        </section>

        {/* History Section */}
        <section id="history">
          <h1 className="section-title gradient-text">Generations History</h1>
          <div className="interaction-card glass-panel generic-content">
            {savedHistory.length === 0 ? (
              <>
                <ImageIcon size={48} color="var(--accent-pink)" style={{ margin: '0 auto 20px' }} />
                <p>Your previous image caption generations will appear here.</p>
                <p className="upload-hint" style={{ marginTop: '10px' }}>Generate and click "Save" to build your history.</p>
              </>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                {savedHistory.map((item, idx) => (
                  <div key={idx} className="glass-panel" style={{ padding: '20px', display: 'flex', gap: '20px', textAlign: 'left', alignItems: 'center', flexWrap: 'wrap' }}>
                    <img src={item.savedImage} alt="Saved history" style={{ width: '120px', height: '120px', objectFit: 'cover', borderRadius: '12px', flexShrink: 0 }} />
                    <div style={{ flex: 1, minWidth: '200px' }}>
                      <p className="caption-text">{item.text}</p>
                      <p className="hashtags">{item.tags}</p>
                      <p className="upload-hint">Saved at {item.savedAt}</p>
                    </div>
                    <button className="icon-btn" onClick={() => copyToClipboard(item.text + ' ' + item.tags, 'hist-' + idx)}>
                      {copiedId === 'hist-' + idx ? <Check size={16} color="green" /> : <Copy size={16} />}
                      Copy
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Services Section */}
        <section id="services">
          <h1 className="section-title gradient-text">Our Services</h1>
          <div className="interaction-card glass-panel generic-content">
            <div style={{ display: 'grid', gap: '20px', textAlign: 'left', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))' }}>
              <div className="glass-panel" style={{ padding: '20px' }}>
                <h3 style={{ color: 'var(--accent-purple)', marginBottom: '10px' }}>Social Media Focus</h3>
                <p>AI-generated content fully optimized with emojis and trending hashtags.</p>
              </div>
              <div className="glass-panel" style={{ padding: '20px' }}>
                <h3 style={{ color: 'var(--accent-purple)', marginBottom: '10px' }}>Deep Learning Engine</h3>
                <p>State-of-the-art CNN+LSTM models for high-accuracy image recognition.</p>
              </div>
            </div>
          </div>
        </section>

        {/* Contact Section */}
        <section id="contact">
          <h1 className="section-title gradient-text">Contact Us</h1>
          <div className="interaction-card glass-panel generic-content">
            <p>Have questions about the algorithm or want to implement the API? We'd love to hear from you.</p>
            <button className="btn-primary" style={{ marginTop: '30px' }}>Send a Message</button>
          </div>
        </section>

      </main>
    </>
  );
}

export default App;