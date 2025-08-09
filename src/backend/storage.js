let statuses = [];

const saveStatus = ({ userId, name, status }) => {
    const newStatus = {
        userId,
        name,
        status,
        timestamp: new Date().toISOString() // Use ISO string for better readability
    };
    statuses.unshift(newStatus); // Add to beginning to keep newest first
    
    // Keep only the latest 100 statuses
    if (statuses.length > 100) {
        statuses = statuses.slice(0, 100);
    }
    
    console.log('Status saved:', newStatus); // Debug log
};

const getLatestStatuses = () => {
    return statuses.slice(0, 3); // Get first 3 (newest) statuses
};

const getUserStatuses = (userId) => {
    return statuses
        .filter(status => status.userId === userId)
        .slice(0, 3); // Get latest 3 for user
};

export default { saveStatus, getLatestStatuses, getUserStatuses };
