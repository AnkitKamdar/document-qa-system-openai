// ComparisonView.jsx
import React, { useState, useEffect } from 'react';
import axios from 'axios';

const ComparisonView = ({ question, documentId }) => {
    const [manualResult, setManualResult] = useState(null);
    const [langchainResult, setLangchainResult] = useState(null);
    const [loading, setLoading] = useState(false);

    const runComparison = async () => {
        if (!question || !documentId) return;

        setLoading(true);
        try {
            const [manual, langchain] = await Promise.all([
                axios.post('http://localhost:5000/api/ask-question', { question, documentId }),
                axios.post('http://localhost:5001/api/ask-question', { question, documentId })
            ]);

            setManualResult({ ...manual.data, responseTime: manual.headers['response-time'] });
            setLangchainResult({ ...langchain.data, responseTime: langchain.headers['response-time'] });
        } catch (error) {
            console.error('Comparison error:', error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="bg-white rounded-lg shadow-lg p-6">
            <div className="flex items-center justify-between mb-4">
                <h2 className="text-2xl font-bold">Implementation Comparison</h2>
                <button
                    onClick={runComparison}
                    disabled={!question || !documentId || loading}
                    className="bg-purple-600 text-white px-4 py-2 rounded-lg disabled:opacity-50"
                >
                    {loading ? 'Running...' : 'Compare Both'}
                </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Manual RAG Results */}
                <div className="border border-orange-300 rounded-lg p-4">
                    <h3 className="text-lg font-semibold mb-3 text-orange-700">Manual RAG</h3>
                    {manualResult ? (
                        <div>
                            <div className="mb-3">
                                <strong>Answer:</strong>
                                <p className="text-gray-700 mt-1">{manualResult.answer}</p>
                            </div>
                            <div className="text-sm text-gray-600">
                                <p>Confidence: {manualResult.confidence?.toFixed(3) || 'N/A'}</p>
                                <p>Chunks used: {manualResult.relevantChunks?.length || 0}</p>
                                <p>Response time: {manualResult.responseTime || 'N/A'}</p>
                            </div>
                        </div>
                    ) : (
                        <p className="text-gray-500">Click "Compare Both" to see results</p>
                    )}
                </div>

                {/* LangChain Results */}
                <div className="border border-green-300 rounded-lg p-4">
                    <h3 className="text-lg font-semibold mb-3 text-green-700">LangChain RAG</h3>
                    {langchainResult ? (
                        <div>
                            <div className="mb-3">
                                <strong>Answer:</strong>
                                <p className="text-gray-700 mt-1">{langchainResult.answer}</p>
                            </div>
                            <div className="text-sm text-gray-600">
                                <p>Confidence: {langchainResult.confidence?.toFixed(3) || 'N/A'}</p>
                                <p>Chunks used: {langchainResult.relevantChunks?.length || 0}</p>
                                <p>Response time: {langchainResult.responseTime || 'N/A'}</p>
                            </div>
                        </div>
                    ) : (
                        <p className="text-gray-500">Click "Compare Both" to see results</p>
                    )}
                </div>
            </div>

            {/* Analysis */}
            {manualResult && langchainResult && (
                <div className="mt-6 p-4 bg-gray-50 rounded-lg">
                    <h4 className="font-semibold mb-2">Quick Analysis:</h4>
                    <ul className="text-sm text-gray-700 space-y-1">
                        <li>• <strong>Code complexity:</strong> Manual (~200 lines) vs LangChain (~20 lines)</li>
                        <li>• <strong>Performance:</strong> Compare response times above</li>
                        <li>• <strong>Flexibility:</strong> Manual (high) vs LangChain (medium)</li>
                        <li>• <strong>Maintenance:</strong> Manual (high effort) vs LangChain (low effort)</li>
                    </ul>
                </div>
            )}
        </div>
    );
};

export default ComparisonView;