// Sample CSV data for testing water usage baseline calculation
export const generateSampleCSV = (): string => {
  const headers = 'Date,Usage (Gallons),Days in Period,Billing Period';
  
  // Generate 24 months of sample data
  const rows: string[] = [];
  const startDate = new Date();
  startDate.setMonth(startDate.getMonth() - 24);
  
  for (let i = 0; i < 24; i++) {
    const currentDate = new Date(startDate);
    currentDate.setMonth(currentDate.getMonth() + i);
    
    // Generate realistic water usage (2000-8000 gallons per month)
    const baseUsage = 3000;
    const seasonalVariation = Math.sin((i % 12) * Math.PI / 6) * 1000; // Seasonal variation
    const randomVariation = (Math.random() - 0.5) * 800; // Random variation
    const usage = Math.round(baseUsage + seasonalVariation + randomVariation);
    
    // Days in billing period (28-31 days)
    const daysInMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0).getDate();
    const billingDays = Math.max(28, Math.min(31, daysInMonth + Math.floor(Math.random() * 3 - 1)));
    
    const dateStr = currentDate.toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: '2-digit', 
      day: '2-digit' 
    });
    
    const billingPeriod = `${currentDate.toLocaleDateString('en-US', { 
      month: 'short', 
      year: 'numeric' 
    })}`;
    
    rows.push(`${dateStr},${usage},${billingDays},${billingPeriod}`);
  }
  
  return [headers, ...rows].join('\n');
};

export const downloadSampleCSV = () => {
  const csvContent = generateSampleCSV();
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  
  if (link.download !== undefined) {
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', 'sample_water_usage.csv');
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }
};