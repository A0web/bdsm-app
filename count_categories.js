
const { StandardQuestions } = require('./server/config/testData');

const counts = {};
StandardQuestions.forEach(q => {
    counts[q.category] = (counts[q.category] || 0) + 1;
});

console.log(counts);
