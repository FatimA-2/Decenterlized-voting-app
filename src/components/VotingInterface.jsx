import React, { useState, useEffect } from 'react';
import { 
  castVote, 
  registerVoter, 
  startVoting, 
  endVoting, 
  hasUserVoted, 
  getAllCandidates 
} from '../utils/contractInteraction';
import './VotingInterface.css';

const VotingInterface = ({ contract, account, isAdmin, votingStarted, votingEnded, onUpdate }) => {
  const [candidates, setCandidates] = useState([]);
  const [selectedCandidate, setSelectedCandidate] = useState('');
  const [voterAddress, setVoterAddress] = useState('');
  const [hasVoted, setHasVoted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    if (contract) {
      loadData();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [contract, account]);

  const loadData = async () => {
    try {
      const candidatesList = await getAllCandidates(contract);
      setCandidates(candidatesList);

      const voted = await hasUserVoted(contract, account);
      setHasVoted(voted);
    } catch (error) {
      console.error('Error loading data:', error);
    }
  };

  const handleVote = async (e) => {
    e.preventDefault();
    if (!selectedCandidate) {
      setError('Please select a candidate');
      return;
    }

    try {
      setLoading(true);
      setError('');
      setSuccess('');

      await castVote(contract, selectedCandidate);
      
      setSuccess('Vote cast successfully! 🎉');
      setHasVoted(true);
      setSelectedCandidate('');
      
      await loadData();
      onUpdate();
      
      setTimeout(() => setSuccess(''), 5000);
    } catch (error) {
      console.error('Error voting:', error);
      setError(error.message || 'Failed to cast vote. Make sure you are registered and have not voted yet.');
    } finally {
      setLoading(false);
    }
  };

  const handleRegisterVoter = async (e) => {
    e.preventDefault();
    if (!voterAddress) {
      setError('Please enter a voter address');
      return;
    }

    try {
      setLoading(true);
      setError('');
      setSuccess('');

      await registerVoter(contract, voterAddress);
      
      setSuccess(`Voter ${voterAddress.substring(0, 10)}... registered successfully!`);
      setVoterAddress('');
      
      setTimeout(() => setSuccess(''), 5000);
    } catch (error) {
      console.error('Error registering voter:', error);
      setError(error.message || 'Failed to register voter.');
    } finally {
      setLoading(false);
    }
  };

  const handleStartVoting = async () => {
    try {
      setLoading(true);
      setError('');
      setSuccess('');

      await startVoting(contract);
      
      setSuccess('Voting started successfully!');
      onUpdate();
      
      setTimeout(() => setSuccess(''), 5000);
    } catch (error) {
      console.error('Error starting voting:', error);
      setError(error.message || 'Failed to start voting.');
    } finally {
      setLoading(false);
    }
  };

  const handleEndVoting = async () => {
    try {
      setLoading(true);
      setError('');
      setSuccess('');

      await endVoting(contract);
      
      setSuccess('Voting ended successfully!');
      onUpdate();
      
      setTimeout(() => setSuccess(''), 5000);
    } catch (error) {
      console.error('Error ending voting:', error);
      setError(error.message || 'Failed to end voting.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="voting-interface">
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

      {/* Admin Controls */}
      {isAdmin && (
        <div className="admin-section">
          <h2>🔧 Admin Controls</h2>
          
          {/* Register Voter */}
          <div className="admin-card">
            <h3>Register Voter</h3>
            <form onSubmit={handleRegisterVoter}>
              <input
                type="text"
                placeholder="Enter voter address (0x...)"
                value={voterAddress}
                onChange={(e) => setVoterAddress(e.target.value)}
                className="input-field"
              />
              <button 
                type="submit" 
                className="btn btn-primary"
                disabled={loading}
              >
                {loading ? 'Registering...' : 'Register Voter'}
              </button>
            </form>
          </div>

          {/* Voting Controls */}
          <div className="admin-card">
            <h3>Voting Controls</h3>
            <div className="button-group">
              {!votingStarted && (
                <button 
                  onClick={handleStartVoting}
                  className="btn btn-success"
                  disabled={loading}
                >
                  {loading ? 'Starting...' : 'Start Voting'}
                </button>
              )}
              
              {votingStarted && !votingEnded && (
                <button 
                  onClick={handleEndVoting}
                  className="btn btn-danger"
                  disabled={loading}
                >
                  {loading ? 'Ending...' : 'End Voting'}
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Voting Section */}
      {votingStarted && !votingEnded && (
        <div className="voter-section">
          <h2>🗳️ Cast Your Vote</h2>
          
          {hasVoted ? (
            <div className="voted-message">
              <div className="checkmark">✓</div>
              <h3>You have already voted!</h3>
              <p>Thank you for participating in this election.</p>
            </div>
          ) : (
            <form onSubmit={handleVote} className="vote-form">
              <p className="vote-instruction">Select a candidate to cast your vote:</p>
              
              <div className="candidates-grid">
                {candidates.map((candidate) => (
                  <div 
                    key={candidate.id}
                    className={`candidate-card ${selectedCandidate === candidate.id ? 'selected' : ''}`}
                    onClick={() => setSelectedCandidate(candidate.id)}
                  >
                    <div className="candidate-radio">
                      <input
                        type="radio"
                        name="candidate"
                        value={candidate.id}
                        checked={selectedCandidate === candidate.id}
                        onChange={() => setSelectedCandidate(candidate.id)}
                      />
                    </div>
                    <div className="candidate-info">
                      <h4>{candidate.name}</h4>
                      <p className="candidate-id">Candidate #{candidate.id}</p>
                    </div>
                  </div>
                ))}
              </div>

              {candidates.length === 0 && (
                <p className="no-candidates">No candidates available yet.</p>
              )}

              <button 
                type="submit" 
                className="btn btn-vote"
                disabled={loading || !selectedCandidate}
              >
                {loading ? 'Submitting Vote...' : 'Submit Vote'}
              </button>
            </form>
          )}
        </div>
      )}

      {/* Voting Not Started */}
      {!votingStarted && (
        <div className="status-message">
          <div className="status-icon">⏳</div>
          <h3>Voting has not started yet</h3>
          <p>Please wait for the admin to start the voting process.</p>
        </div>
      )}

      {/* Voting Ended */}
      {votingEnded && (
        <div className="status-message">
          <div className="status-icon">🏁</div>
          <h3>Voting has ended</h3>
          <p>Check the Results tab to see the final results.</p>
        </div>
      )}
    </div>
  );
};

export default VotingInterface;
