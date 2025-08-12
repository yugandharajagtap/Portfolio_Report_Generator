let chart; // Global chart instance

async function generateReport() {
  const clientId = document.getElementById('clientId').value;
  const selectedQuarter = document.getElementById('quarter').value;
  const quarters = ['Q1', 'Q2', 'Q3', 'Q4'];

  let chartData = {
    labels: [],
    investments: [],
    gains: [],
    rois: [],
    client_name: '',
    selected_quarter_data: null
  };

  for (let q of quarters) {
    const response = await fetch('http://127.0.0.1:8000/generate_report', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        client_id: parseInt(clientId),
        quarter: q
      })
    });

    const data = await response.json();

    if (!chartData.client_name) {
      chartData.client_name = data.client_name || `Client ${clientId}`;
    }

    chartData.labels.push(q);
    chartData.investments.push(data.total_investment);
    chartData.gains.push(data.total_gain);
    chartData.rois.push(data.roi);

    if (q === selectedQuarter) {
      chartData.selected_quarter_data = data;
    }
  }

  // 📝 Selected Quarter Summary
  const selected = chartData.selected_quarter_data;
  document.getElementById('report').innerHTML = `
    <h3>📝 <b>${chartData.client_name} - ${selectedQuarter}</b></h3>
    <p><strong>Investment:</strong> ₹${selected.total_investment}</p>
    <p><strong>Gain:</strong> ₹${selected.total_gain}</p>
    <p><strong>ROI:</strong> ${selected.roi.toFixed(2)}%</p>
  `;

  function getColors(activeColor, fadedColor) {
    return chartData.labels.map(q => q === selectedQuarter ? activeColor : fadedColor);
  }

  const investmentColors = getColors('#003f88', '#90caf9');
  const gainColors = getColors('#006400', '#a5d6a7');
  const roiColors = getColors('#ff8f00', '#ffe082');

  if (chart) chart.destroy();

  const ctx = document.getElementById('reportChart').getContext('2d');
  chart = new Chart(ctx, {
    type: 'bar',
    data: {
      labels: chartData.labels,
      datasets: [
        {
          label: 'Investment (₹)',
          data: chartData.investments,
          backgroundColor: investmentColors
        },
        {
          label: 'Gain (₹)',
          data: chartData.gains,
          backgroundColor: gainColors
        },
        {
          label: 'ROI (%)',
          data: chartData.rois,
          backgroundColor: roiColors,
          yAxisID: 'roi-axis'
        }
      ]
    },
    options: {
      responsive: true,
      scales: {
        y: {
          beginAtZero: true,
          title: { display: true, text: 'Amount (₹)' }
        },
        'roi-axis': {
          position: 'right',
          beginAtZero: true,
          title: { display: true, text: 'ROI (%)' },
          grid: { drawOnChartArea: false }
        }
      }
    }
  });

  // ✅ Clean Quarterly Overview Summary
  document.getElementById('summary').innerHTML = `
    <h4>📌 Quarterly Overview</h4>
    <p>💬 <i>${chartData.client_name}</i> invested across 4 quarters with a total gain of ₹${chartData.gains.reduce((a,b)=>a+b, 0)} 
    and an average ROI of ${(chartData.rois.reduce((a,b)=>a+b, 0)/4).toFixed(2)}%.</p>
  `;
}
