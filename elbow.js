// Simple k-means and elbow method visualization (front-end only)

let data = [];

function generateData() {
    const numPoints = parseInt(document.getElementById('numPoints').value);
    data = [];
    for (let i = 0; i < numPoints; i++) {
        // Generate points in 2D with some clusters
        let angle = Math.random() * 2 * Math.PI;
        let radius = 50 + 100 * Math.random();
        let cx = 200 + 120 * Math.cos(angle + (i % 3) * 2);
        let cy = 200 + 120 * Math.sin(angle + (i % 3) * 2);
        data.push([cx + Math.random() * 30, cy + Math.random() * 30]);
    }
    drawScatter();
}

function drawScatter(centroids = [], assignments = []) {
    const canvas = document.getElementById('scatterPlot');
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    // Draw points
    for (let i = 0; i < data.length; i++) {
        ctx.beginPath();
        ctx.arc(data[i][0], data[i][1], 4, 0, 2 * Math.PI);
        ctx.fillStyle = assignments.length ? colorFor(assignments[i]) : '#0074D9';
        ctx.fill();
    }
    // Draw centroids
    for (let c = 0; c < centroids.length; c++) {
        ctx.beginPath();
        ctx.arc(centroids[c][0], centroids[c][1], 8, 0, 2 * Math.PI);
        ctx.fillStyle = colorFor(c);
        ctx.fill();
        ctx.strokeStyle = '#333';
        ctx.stroke();
    }
}

function colorFor(i) {
    const colors = ['#FF4136', '#2ECC40', '#0074D9', '#FFDC00', '#B10DC9', '#FF851B', '#7FDBFF', '#39CCCC', '#01FF70', '#F012BE'];
    return colors[i % colors.length];
}

function runElbow() {
    const maxK = parseInt(document.getElementById('maxK').value);
    if (data.length === 0) generateData();
    let sseList = [];
    for (let k = 1; k <= maxK; k++) {
        let {centroids, assignments, sse} = kmeans(data, k, 10);
        sseList.push(sse);
        if (k === 3) drawScatter(centroids, assignments); // Show clustering for k=3
    }
    drawElbow(sseList);
}

function kmeans(points, k, maxIter) {
    // Randomly initialize centroids
    let centroids = [];
    for (let i = 0; i < k; i++) {
        let idx = Math.floor(Math.random() * points.length);
        centroids.push([...points[idx]]);
    }
    let assignments = new Array(points.length).fill(0);
    for (let iter = 0; iter < maxIter; iter++) {
        // Assign points
        for (let i = 0; i < points.length; i++) {
            let minDist = Infinity, minIdx = 0;
            for (let c = 0; c < k; c++) {
                let d = dist2(points[i], centroids[c]);
                if (d < minDist) { minDist = d; minIdx = c; }
            }
            assignments[i] = minIdx;
        }
        // Update centroids
        let sums = Array.from({length: k}, () => [0, 0]);
        let counts = Array(k).fill(0);
        for (let i = 0; i < points.length; i++) {
            sums[assignments[i]][0] += points[i][0];
            sums[assignments[i]][1] += points[i][1];
            counts[assignments[i]]++;
        }
        for (let c = 0; c < k; c++) {
            if (counts[c] > 0) {
                centroids[c][0] = sums[c][0] / counts[c];
                centroids[c][1] = sums[c][1] / counts[c];
            }
        }
    }
    // Compute SSE
    let sse = 0;
    for (let i = 0; i < points.length; i++) {
        sse += dist2(points[i], centroids[assignments[i]]);
    }
    return {centroids, assignments, sse};
}

function dist2(a, b) {
    return (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2;
}

function drawElbow(sseList) {
    const canvas = document.getElementById('elbowPlot');
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.beginPath();
    ctx.moveTo(40, 260);
    ctx.lineTo(40, 20);
    ctx.lineTo(390, 20);
    ctx.strokeStyle = '#333';
    ctx.stroke();
    // Plot SSE
    let maxSSE = Math.max(...sseList);
    for (let k = 0; k < sseList.length; k++) {
        let x = 40 + (k) * (340 / (sseList.length - 1));
        let y = 260 - (sseList[k] / maxSSE) * 220;
        ctx.beginPath();
        ctx.arc(x, y, 5, 0, 2 * Math.PI);
        ctx.fillStyle = '#FF4136';
        ctx.fill();
        if (k > 0) {
            let prevX = 40 + (k - 1) * (340 / (sseList.length - 1));
            let prevY = 260 - (sseList[k - 1] / maxSSE) * 220;
            ctx.beginPath();
            ctx.moveTo(prevX, prevY);
            ctx.lineTo(x, y);
            ctx.strokeStyle = '#FF4136';
            ctx.stroke();
        }
    }
    // X/Y labels
    ctx.fillStyle = '#333';
    ctx.fillText('K', 380, 280);
    ctx.fillText('SSE', 5, 30);
    for (let k = 0; k < sseList.length; k++) {
        let x = 40 + (k) * (340 / (sseList.length - 1));
        ctx.fillText((k + 1).toString(), x - 3, 280);
    }
}

// Initial data
generateData();
