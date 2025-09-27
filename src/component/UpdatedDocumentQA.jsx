// frontend/src/components/DocumentQA.jsx
import React, { useState } from 'react';
import axios from 'axios';
import FileUpload from './FileUpload';

const UpdatedDocumentQA = () => {
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState('');
  const [documentProcessed, setDocumentProcessed] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [currentDocumentId, setCurrentDocumentId] = useState(null);
  const [currentFileName, setCurrentFileName] = useState('');
  const [asking, setAsking] = useState(false);

  // Reset state when new document is uploaded
  const resetState = () => {
    setDocumentProcessed(false);
    setCurrentDocumentId(null);
    setCurrentFileName('');
    setQuestion('');
    setAnswer('');
    setProcessing(false);
  };

  const handleFileProcessed = async (uploadResponse) => {
    console.log('Upload response:', uploadResponse);
    
    // Reset previous state
    resetState();
    
    const { extractedText, documentId, fileName } = uploadResponse;
    
    if (!extractedText) {
      alert('No text extracted from file');
      return;
    }

    if (extractedText.length < 50) {
      alert('Document seems too short. Please upload a document with more content.');
      return;
    }
    
    try {
      setProcessing(true);
      setCurrentFileName(fileName);
      
      const processResponse = await axios.post('http://localhost:5000/api/process-document', {
        text: extractedText,
        documentId: documentId
      });
      
      console.log('Process response:', processResponse.data);
      
      setCurrentDocumentId(documentId);
      setDocumentProcessed(true);
      alert(`✅ Document "${fileName}" is ready for Q&A!\n\n📊 Created ${processResponse.data.chunkCount} searchable sections.\n\n💬 You can now ask questions about the document.`);
      
    } catch (error) {
      console.error('Processing error:', error);
      const errorMsg = error.response?.data?.details || error.message;
      alert(`❌ Error processing document: ${errorMsg}`);
    } finally {
      setProcessing(false);
    }
  };

  const askQuestion = async () => {
    if (!currentDocumentId || !question.trim()) return;
    
    try {
      setAsking(true);
      setAnswer(''); // Clear previous answer
      
      const response = await axios.post('http://localhost:5000/api/ask-question', {
        question: question.trim(),
        documentId: currentDocumentId
      });
      
      setAnswer(response.data.answer);
      
      // Optional: Show which chunks were used
      if (response.data.relevantChunks && response.data.relevantChunks.length > 0) {
        console.log('Relevant chunks:', response.data.relevantChunks);
      }
      
    } catch (error) {
      console.error('Question error:', error);
      const errorMsg = error.response?.data?.details || error.message;
      setAnswer(`❌ Error: ${errorMsg}`);
    } finally {
      setAsking(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !asking) {
      askQuestion();
    }
  };

  return (
    <div style={{ padding: '20px', maxWidth: '900px', margin: '0 auto', fontFamily: 'Arial, sans-serif' }}>
      <h1 style={{ textAlign: 'center', color: '#333', marginBottom: '30px' }}>
        🤖 Document Q&A System
      </h1>
      
      {/* Step 1: Upload Document */}
      <div style={{ 
        marginBottom: '30px', 
        padding: '20px', 
        border: '2px dashed #ccc', 
        borderRadius: '10px',
        backgroundColor: '#f9f9f9' 
      }}>
        <h2 style={{ color: '#555', marginBottom: '15px' }}>📄 Step 1: Upload Document</h2>
        <FileUpload onFileProcessed={handleFileProcessed} />
        
        {processing && (
          <div style={{ 
            marginTop: '15px', 
            padding: '15px', 
            backgroundColor: '#e3f2fd', 
            borderRadius: '5px',
            border: '1px solid #2196f3'
          }}>
            <p style={{ margin: 0, color: '#1976d2' }}>
              ⚙️ Processing "{currentFileName}" for AI analysis...
              <br />
              <small>This may take 30-60 seconds depending on document size.</small>
            </p>
          </div>
        )}
      </div>

      {/* Step 2: Ask Questions (only show when document is processed) */}
      {documentProcessed && !processing && (
        <div style={{ 
          marginBottom: '30px', 
          padding: '20px', 
          border: '2px solid #4caf50', 
          borderRadius: '10px',
          backgroundColor: '#f1f8e9' 
        }}>
          <h2 style={{ color: '#388e3c', marginBottom: '15px' }}>
            ❓ Step 2: Ask Questions about "{currentFileName}"
          </h2>
          
          <div style={{ display: 'flex', gap: '10px', marginBottom: '15px' }}>
            <input
              type="text"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="What would you like to know about this document?"
              style={{ 
                flex: 1,
                padding: '12px', 
                fontSize: '16px',
                border: '1px solid #ccc',
                borderRadius: '5px'
              }}
              disabled={asking}
            />
            <button 
              onClick={askQuestion} 
              disabled={!question.trim() || asking}
              style={{
                padding: '12px 24px',
                fontSize: '16px',
                backgroundColor: asking ? '#ccc' : '#4caf50',
                color: 'white',
                border: 'none',
                borderRadius: '5px',
                cursor: asking ? 'not-allowed' : 'pointer'
              }}
            >
              {asking ? '🤔 Thinking...' : '🔍 Ask'}
            </button>
          </div>

          {/* Suggested Questions */}
          <div style={{ marginBottom: '20px' }}>
            <p style={{ margin: '0 0 10px 0', color: '#666', fontSize: '14px' }}>
              💡 <strong>Suggested questions:</strong>
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
              {[
                "What is this document about?",
                "What are the main topics?",
                "Can you summarize the key points?"
              ].map((suggestion, index) => (
                <button
                  key={index}
                  onClick={() => setQuestion(suggestion)}
                  style={{
                    padding: '6px 12px',
                    fontSize: '12px',
                    backgroundColor: '#e8f5e8',
                    color: '#2e7d32',
                    border: '1px solid #4caf50',
                    borderRadius: '15px',
                    cursor: 'pointer'
                  }}
                  disabled={asking}
                >
                  {suggestion}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Answer Display */}
      {answer && (
        <div style={{ 
          padding: '20px', 
          backgroundColor: '#fff', 
          border: '1px solid #ddd',
          borderRadius: '10px',
          boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
        }}>
          <h3 style={{ color: '#333', marginBottom: '15px' }}>💬 Answer:</h3>
          <div style={{ 
            lineHeight: '1.6', 
            color: '#555',
            fontSize: '16px',
            whiteSpace: 'pre-wrap'  // Preserve line breaks
          }}>
            {answer}
          </div>
        </div>
      )}

      {/* Upload New Document Button */}
      {documentProcessed && (
        <div style={{ textAlign: 'center', marginTop: '30px' }}>
          <button
            onClick={resetState}
            style={{
              padding: '12px 24px',
              fontSize: '14px',
              backgroundColor: '#ff9800',
              color: 'white',
              border: 'none',
              borderRadius: '5px',
              cursor: 'pointer'
            }}
          >
            📄 Upload New Document
          </button>
        </div>
      )}
    </div>
  );
};

export default UpdatedDocumentQA;