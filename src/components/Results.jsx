import React, { useState, useEffect } from 'react';
import { getAllCandidates, getWinner } from '../utils/contractInteraction';
import './Results.css';

const Results = ({ contract, votingEnded }) => {
  const [candidates, setCandidates] = useState([]);
  const [winner, setWinner] = useState(null);
  const [totalVotes, setTotalVotes] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (contract) {
      loadResults();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [contract, votingEnded]);

  const loadResults = async () => {
    try {
      setLoading(true);
      
      // Get all candidates
      const candidatesList = await getAllCandidates(contract);
      
      // Sort by vote count (descending)
      const sortedCandidates = candidatesList.sort((a, b) => b.voteCount - a.voteCount);
      setCandidates(sortedCandidates);

      // Calculate total votes
      const total = sortedCandidates.reduce((sum, candidate) => sum + candidate.voteCount, 0);
      setTotalVotes(total);

      // Get winner if voting has ended
      if (votingEnded) {
        try {
          const winnerData = await getWinner(contract);
          setWinner(winnerData);
        } catch (error) {
          console.log('No winner yet or voting not ended');
        }
      }

      setLoading(false);
    } catch (error) {
      console.error('Error loading results:', error);
      setLoading(false);
    }
  };

  const getPercentage = (voteCount) => {
    if (totalVotes === 0) return 0;
    return ((voteCount / totalVotes) * 100).toFixed(2);
  };

  const getBarColor = (index) => {
    const colors = [
      'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
      'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
      'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)',
      'linear-gradient(135deg, #fa709a 0%, #fee140 100%)',
    ];
    return colors[index % colors.length];
  };

  if (loading) {
    return (
      <div className="results-loading">
        <div className="spinner"></div>
        <p>Loading results...</p>
      </div>
    );
  }

  return (
    <div className="results">
      <h2>📊 Election Results</h2>

      {/* Winner Announcement */}
      {votingEnded && winner && (
        <div className="winner-announcement">
          <div className="trophy">🏆</div>
          <h3>Winner!</h3>
          <p className="winner-name">{winner.name}</p>
          <p className="winner-votes">{winner.voteCount} votes</p>
        </div>
      )}

      {/* Statistics */}
      <div className="statistics">
        <div className="stat-card">
          <div className="stat-icon">🗳️</div>
          <div className="stat-info">
            <h4>Total Votes</h4>
            <p className="stat-value">{totalVotes}</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">👥</div>
          <div className="stat-info">
            <h4>Candidates</h4>
            <p className="stat-value">{candidates.length}</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">📈</div>
          <div className="stat-info">
            <h4>Status</h4>
            <p className="stat-value">{votingEnded ? 'Ended' : 'Active'}</p>
          </div>
        </div>
      </div>

      {/* Results Chart */}
      <div className="results-chart">
        <h3>Vote Distribution</h3>
        
        {candidates.length === 0 ? (
          <div className="empty-results">
            <p>No candidates available</p>
          </div>
        ) : totalVotes === 0 ? (
          <div className="empty-results">
            <p>No votes cast yet</p>
          </div>
        ) : (
          <div className="chart-container">
            {candidates.map((candidate, index) => {
              const percentage = getPercentage(candidate.voteCount);
              return (
                <div key={candidate.id} className="result-row">
                  <div className="result-header">
                    <div className="candidate-rank">
                      {index === 0 && votingEnded ? '👑' : `#${index + 1}`}
                    </div>
                    <div className="candidate-name-votes">
                      <span className="candidate-name">{candidate.name}</span>
                      <span className="candidate-votes">
                        {candidate.voteCount} {candidate.voteCount === 1 ? 'vote' : 'votes'}
                      </span>
                    </div>
                    <div className="percentage">{percentage}%</div>
                  </div>
                  <div className="progress-bar">
                    <div 
                      className="progress-fill"
                      style={{ 
                        width: `${percentage}%`,
                        background: getBarColor(index)
                      }}
                    >
                      <span className="progress-label"></span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Detailed Table */}
      <div className="results-table">
        <h3>Detailed Results</h3>
        <table>
          <thead>
            <tr>
              <th>Rank</th>
              <th>ID</th>
              <th>Candidate Name</th>
              <th>Votes</th>
              <th>Percentage</th>
            </tr>
          </thead>
          <tbody>
            {candidates.map((candidate, index) => (
              <tr key={candidate.id} className={index === 0 && votingEnded ? 'winner-row' : ''}>
                <td className="rank-cell">
                  {index === 0 && votingEnded ? (
                    <span className="crown">👑</span>
                  ) : (
                    <span className="rank-number">#{index + 1}</span>
                  )}
                </td>
                <td>{candidate.id}</td>
                <td className="name-cell">{candidate.name}</td>
                <td className="votes-cell">{candidate.voteCount}</td>
                <td className="percentage-cell">
                  <span className="percentage-badge">
                    {getPercentage(candidate.voteCount)}%
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {candidates.length === 0 && (
          <div className="empty-table">
            <p>No data available</p>
          </div>
        )}
      </div>

      {/* Blockchain Info */}
      <div className="blockchain-info">
        <div className="info-icon">🔗</div>
        <div className="info-text">
          <h4>Blockchain Verified</h4>
          <p>All results are transparently stored on the Ethereum blockchain and cannot be tampered with.</p>
        </div>
      </div>
    </div>
  );
};

export default Results;
