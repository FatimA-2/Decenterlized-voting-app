import React, { useState, useEffect } from 'react';
import { addCandidate, getAllCandidates } from '../utils/contractInteraction';
import './CandidateList.css';

const CandidateList = ({ contract, isAdmin, votingStarted, onUpdate }) => {
  const [candidates, setCandidates] = useState([]);
  const [candidateName, setCandidateName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    if (contract) {
      loadCandidates();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [contract]);

  const loadCandidates = async () => {
    try {
      const candidatesList = await getAllCandidates(contract);
      setCandidates(candidatesList);
    } catch (error) {
      console.error('Error loading candidates:', error);
    }
  };

  const handleAddCandidate = async (e) => {
    e.preventDefault();
    if (!candidateName.trim()) {
      setError('Please enter a candidate name');
      return;
    }

    try {
      setLoading(true);
      setError('');
      setSuccess('');

      await addCandidate(contract, candidateName);
      
      setSuccess(`Candidate "${candidateName}" added successfully!`);
      setCandidateName('');
      
      await loadCandidates();
      onUpdate();
      
      setTimeout(() => setSuccess(''), 5000);
    } catch (error) {
      console.error('Error adding candidate:', error);
      setError(error.message || 'Failed to add candidate. Make sure voting has not started.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="candidate-list">
      <h2>📋 Candidates List</h2>

      {error && (
        <div className="message error-msg">
          <span className="icon">❌</span>
          {error}
        </div>
      )}

      {success && (
        <div className="message success-msg">
          <span className="icon">✅</span>
          {success}
        </div>
      )}

      {/* Add Candidate Form (Admin Only, Before Voting Starts) */}
      {isAdmin && !votingStarted && (
        <div className="add-candidate-section">
          <h3>➕ Add New Candidate</h3>
          <form onSubmit={handleAddCandidate} className="add-candidate-form">
            <input
              type="text"
              placeholder="Enter candidate name"
              value={candidateName}
              onChange={(e) => setCandidateName(e.target.value)}
              className="input-field"
            />
            <button 
              type="submit" 
              className="btn btn-primary"
              disabled={loading}
            >
              {loading ? 'Adding...' : 'Add Candidate'}
            </button>
          </form>
        </div>
      )}

      {/* Candidates Display */}
      <div className="candidates-section">
        <h3>All Candidates ({candidates.length})</h3>
        
        {candidates.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">📝</div>
            <p>No candidates added yet.</p>
            {isAdmin && !votingStarted && (
              <p className="hint">Use the form above to add candidates.</p>
            )}
          </div>
        ) : (
          <div className="candidates-list">
            {candidates.map((candidate, index) => (
              <div key={candidate.id} className="candidate-item">
                <div className="candidate-number">#{candidate.id}</div>
                <div className="candidate-details">
                  <h4>{candidate.name}</h4>
                  <div className="candidate-stats">
                    <span className="vote-count">
                      🗳️ {candidate.voteCount} {candidate.voteCount === 1 ? 'vote' : 'votes'}
                    </span>
                  </div>
                </div>
                <div className="candidate-badge">
                  {index === 0 && candidates.every(c => c.voteCount === 0) && (
                    <span className="badge new">NEW</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Information Box */}
      <div className="info-box">
        <div className="info-icon">ℹ️</div>
        <div className="info-content">
          <h4>Important Information</h4>
          <ul>
            <li>Candidates can only be added before voting starts</li>
            <li>Each candidate is assigned a unique ID</li>
            <li>Vote counts are updated in real-time</li>
            <li>All data is stored on the blockchain</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default CandidateList;
