import React, { useState, useEffect } from 'react';
import './App.css';
import VotingInterface from './components/VotingInterface';
import CandidateList from './components/CandidateList';
import Results from './components/Results';
import { connectWallet, getCurrentAccount, getContract } from './utils/contractInteraction';

function App() {
  const [account, setAccount] = useState('');
  const [contract, setContract] = useState(null);
  const [electionName, setElectionName] = useState('');
  const [isAdmin, setIsAdmin] = useState(false);
  const [votingStarted, setVotingStarted] = useState(false);
  const [votingEnded, setVotingEnded] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('vote');

  useEffect(() => {
    loadBlockchainData();
  }, []);

  const loadBlockchainData = async () => {
    try {
      setLoading(true);
      setError('');

      // Check if MetaMask is installed
      if (typeof window.ethereum === 'undefined') {
        setError('Please install MetaMask to use this application!');
        setLoading(false);
        return;
      }

      // Get contract instance
      const contractInstance = await getContract();
      setContract(contractInstance);

      // Get current account
      const currentAccount = await getCurrentAccount();
      if (currentAccount) {
        setAccount(currentAccount);

        // Get contract data
        const name = await contractInstance.electionName();
        setElectionName(name);

        const admin = await contractInstance.admin();
        setIsAdmin(currentAccount.toLowerCase() === admin.toLowerCase());

        const started = await contractInstance.votingStarted();
        setVotingStarted(started);

        const ended = await contractInstance.votingEnded();
        setVotingEnded(ended);
      }

      setLoading(false);
    } catch (err) {
      console.error('Error loading blockchain data:', err);
      setError('Failed to load blockchain data. Make sure you are connected to the correct network and the contract is deployed.');
      setLoading(false);
    }
  };

  const handleConnectWallet = async () => {
    try {
      setError('');
      const account = await connectWallet();
      setAccount(account);
      await loadBlockchainData();
    } catch (err) {
      console.error('Error connecting wallet:', err);
      setError('Failed to connect wallet. Please try again.');
    }
  };

  const handleAccountsChanged = (accounts) => {
    if (accounts.length === 0) {
      setAccount('');
      setError('Please connect to MetaMask.');
    } else {
      setAccount(accounts[0]);
      loadBlockchainData();
    }
  };

  useEffect(() => {
    if (window.ethereum) {
      window.ethereum.on('accountsChanged', handleAccountsChanged);
      window.ethereum.on('chainChanged', () => window.location.reload());
    }

    return () => {
      if (window.ethereum) {
        window.ethereum.removeListener('accountsChanged', handleAccountsChanged);
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="App">
      <header className="App-header">
        <div className="header-content">
          <h1>🗳️ {electionName || 'Decentralized Voting System'}</h1>
          <div className="account-info">
            {account ? (
              <div className="connected">
                <span className="status-indicator connected"></span>
                <span className="account-address">
                  {account.substring(0, 6)}...{account.substring(account.length - 4)}
                </span>
                {isAdmin && <span className="admin-badge">ADMIN</span>}
              </div>
            ) : (
              <button className="connect-button" onClick={handleConnectWallet}>
                Connect Wallet
              </button>
            )}
          </div>
        </div>

        <div className="voting-status">
          {votingEnded ? (
            <span className="status ended">Voting Ended</span>
          ) : votingStarted ? (
            <span className="status active">Voting Active</span>
          ) : (
            <span className="status pending">Voting Not Started</span>
          )}
        </div>
      </header>

      {error && (
        <div className="error-message">
          <span className="error-icon">⚠️</span>
          {error}
        </div>
      )}

      {loading ? (
        <div className="loading">
          <div className="spinner"></div>
          <p>Loading blockchain data...</p>
        </div>
      ) : !account ? (
        <div className="welcome-screen">
          <h2>Welcome to the Decentralized Voting System</h2>
          <p>Connect your wallet to get started</p>
          <button className="connect-button-large" onClick={handleConnectWallet}>
            Connect MetaMask Wallet
          </button>
          <div className="features">
            <div className="feature">
              <span className="feature-icon">🔒</span>
              <h3>Secure</h3>
              <p>Blockchain-based voting ensures transparency and immutability</p>
            </div>
            <div className="feature">
              <span className="feature-icon">🌐</span>
              <h3>Decentralized</h3>
              <p>No central authority can manipulate votes</p>
            </div>
            <div className="feature">
              <span className="feature-icon">✅</span>
              <h3>Transparent</h3>
              <p>All votes are publicly verifiable on the blockchain</p>
            </div>
          </div>
        </div>
      ) : (
        <main className="main-content">
          <div className="tabs">
            <button
              className={`tab ${activeTab === 'vote' ? 'active' : ''}`}
              onClick={() => setActiveTab('vote')}
            >
              Cast Vote
            </button>
            <button
              className={`tab ${activeTab === 'candidates' ? 'active' : ''}`}
              onClick={() => setActiveTab('candidates')}
            >
              Candidates
            </button>
            <button
              className={`tab ${activeTab === 'results' ? 'active' : ''}`}
              onClick={() => setActiveTab('results')}
            >
              Results
            </button>
          </div>

          <div className="tab-content">
            {activeTab === 'vote' && (
              <VotingInterface
                contract={contract}
                account={account}
                isAdmin={isAdmin}
                votingStarted={votingStarted}
                votingEnded={votingEnded}
                onUpdate={loadBlockchainData}
              />
            )}
            {activeTab === 'candidates' && (
              <CandidateList
                contract={contract}
                isAdmin={isAdmin}
                votingStarted={votingStarted}
                onUpdate={loadBlockchainData}
              />
            )}
            {activeTab === 'results' && (
              <Results
                contract={contract}
                votingEnded={votingEnded}
              />
            )}
          </div>
        </main>
      )}

      <footer className="App-footer">
        <p>Powered by Ethereum Blockchain & React</p>
        <p className="network-info">Network: Ganache Local (Chain ID: 1337)</p>
      </footer>
    </div>
  );
}

export default App;
