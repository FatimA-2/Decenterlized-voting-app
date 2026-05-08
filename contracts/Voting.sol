// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

contract Voting {
    // Struct to represent a candidate
    struct Candidate {
        uint id;
        string name;
        uint voteCount;
    }
    
    // Struct to represent a voter
    struct Voter {
        bool hasVoted;
        uint votedCandidateId;
        bool isRegistered;
    }
    
    // State variables
    address public admin;
    string public electionName;
    bool public votingStarted;
    bool public votingEnded;
    
    // Mappings
    mapping(uint => Candidate) public candidates;
    mapping(address => Voter) public voters;
    
    uint public candidatesCount;
    uint public totalVotes;
    
    // Events
    event CandidateAdded(uint indexed candidateId, string name);
    event VoterRegistered(address indexed voter);
    event VoteCast(address indexed voter, uint indexed candidateId);
    event VotingStarted();
    event VotingEnded();
    
    // Modifiers
    modifier onlyAdmin() {
        require(msg.sender == admin, "Only admin can perform this action");
        _;
    }
    
    modifier votingActive() {
        require(votingStarted && !votingEnded, "Voting is not active");
        _;
    }
    
    modifier votingNotStarted() {
        require(!votingStarted, "Voting has already started");
        _;
    }
    
    // Constructor
    constructor(string memory _electionName) {
        admin = msg.sender;
        electionName = _electionName;
        votingStarted = false;
        votingEnded = false;
    }
    
    // Add a candidate (only admin, before voting starts)
    function addCandidate(string memory _name) public onlyAdmin votingNotStarted {
        require(bytes(_name).length > 0, "Candidate name cannot be empty");
        candidatesCount++;
        candidates[candidatesCount] = Candidate(candidatesCount, _name, 0);
        emit CandidateAdded(candidatesCount, _name);
    }
    
    // Register a voter (only admin)
    function registerVoter(address _voter) public onlyAdmin {
        require(!voters[_voter].isRegistered, "Voter is already registered");
        voters[_voter].isRegistered = true;
        voters[_voter].hasVoted = false;
        emit VoterRegistered(_voter);
    }
    
    // Start voting (only admin)
    function startVoting() public onlyAdmin votingNotStarted {
        require(candidatesCount > 0, "No candidates added");
        votingStarted = true;
        emit VotingStarted();
    }
    
    // Cast a vote
    function vote(uint _candidateId) public votingActive {
        require(voters[msg.sender].isRegistered, "You are not registered to vote");
        require(!voters[msg.sender].hasVoted, "You have already voted");
        require(_candidateId > 0 && _candidateId <= candidatesCount, "Invalid candidate");
        
        voters[msg.sender].hasVoted = true;
        voters[msg.sender].votedCandidateId = _candidateId;
        candidates[_candidateId].voteCount++;
        totalVotes++;
        
        emit VoteCast(msg.sender, _candidateId);
    }
    
    // End voting (only admin)
    function endVoting() public onlyAdmin {
        require(votingStarted, "Voting has not started");
        require(!votingEnded, "Voting has already ended");
        votingEnded = true;
        emit VotingEnded();
    }
    
    // Get all candidates
    function getAllCandidates() public view returns (Candidate[] memory) {
        Candidate[] memory allCandidates = new Candidate[](candidatesCount);
        for (uint i = 1; i <= candidatesCount; i++) {
            allCandidates[i - 1] = candidates[i];
        }
        return allCandidates;
    }
    
    // Get winner
    function getWinner() public view returns (string memory winnerName, uint winnerVoteCount) {
        require(votingEnded, "Voting is still ongoing");
        require(candidatesCount > 0, "No candidates available");
        
        uint winningVoteCount = 0;
        uint winningCandidateId = 0;
        
        for (uint i = 1; i <= candidatesCount; i++) {
            if (candidates[i].voteCount > winningVoteCount) {
                winningVoteCount = candidates[i].voteCount;
                winningCandidateId = i;
            }
        }
        
        winnerName = candidates[winningCandidateId].name;
        winnerVoteCount = winningVoteCount;
    }
    
    // Check if voter has voted
    function hasVoted(address _voter) public view returns (bool) {
        return voters[_voter].hasVoted;
    }
    
    // Get voter's vote
    function getVoterVote(address _voter) public view returns (uint) {
        require(voters[_voter].hasVoted, "Voter has not voted yet");
        return voters[_voter].votedCandidateId;
    }
}