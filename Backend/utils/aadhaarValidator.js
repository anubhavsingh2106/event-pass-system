/**
 * Validates Aadhaar number using Verhoeff algorithm
 * This is CLIENT-SIDE validation only - no UIDAI API calls
 */
const validateAadhaar = (aadhaar) => {
  // Remove spaces and validate format
  const cleaned = aadhaar.replace(/\s/g, '');
  
  if (cleaned.length !== 12 || !/^\d{12}$/.test(cleaned)) {
    return { 
      valid: false, 
      message: 'Aadhaar must be exactly 12 digits' 
    };
  }

  // Verhoeff algorithm tables
  const d = [
    [0,1,2,3,4,5,6,7,8,9],
    [1,2,3,4,0,6,7,8,9,5],
    [2,3,4,0,1,7,8,9,5,6],
    [3,4,0,1,2,8,9,5,6,7],
    [4,0,1,2,3,9,5,6,7,8],
    [5,9,8,7,6,0,4,3,2,1],
    [6,5,9,8,7,1,0,4,3,2],
    [7,6,5,9,8,2,1,0,4,3],
    [8,7,6,5,9,3,2,1,0,4],
    [9,8,7,6,5,4,3,2,1,0]
  ];

  const p = [
    [0,1,2,3,4,5,6,7,8,9],
    [1,5,7,6,2,8,3,0,9,4],
    [5,8,0,3,7,9,6,1,4,2],
    [8,9,1,6,0,4,3,5,2,7],
    [9,4,5,3,1,2,6,8,7,0],
    [4,2,8,6,5,7,3,9,0,1],
    [2,7,9,3,8,0,6,4,1,5],
    [7,0,4,6,9,1,3,2,5,8]
  ];

  let c = 0;
  const nums = cleaned.split('').map(Number).reverse();

  nums.forEach((num, i) => {
    c = d[c][p[(i % 8)][num]];
  });

  if (c !== 0) {
    return { 
      valid: false, 
      message: 'Invalid Aadhaar number (checksum failed)' 
    };
  }

  return { 
    valid: true, 
    message: 'Valid Aadhaar number' 
  };
};

module.exports = { validateAadhaar };