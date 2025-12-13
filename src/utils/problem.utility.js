import axios from 'axios';

export const getLanguageIdByName = (language_name) => {
  const language_map = {
    c: 50,
    cpp: 54,
    java: 62,
    python: 71,
    javascript: 63,   // fixed key
  };

  if (!language_name) return null;

  const normalizedName = language_name.toLowerCase();
  console.log("Language:", normalizedName);
  console.log("ID:", language_map[normalizedName]);

  return language_map[normalizedName] || null;
};


const waiting = async (ms) => {
  setTimeout(() => {
    return 1;
  }, ms);
}

export const submitBatch = async (submissions) => {
  // Encode submissions to base64
  const encodedSubmissions = submissions.map(sub => ({
    ...sub,
    source_code: Buffer.from(sub.source_code).toString('base64'),
    stdin: Buffer.from(sub.stdin || '').toString('base64'),
    expected_output: Buffer.from(sub.expected_output || '').toString('base64')
  }));

  const options = {
    method: 'POST',
    url: 'https://judge0-ce.p.rapidapi.com/submissions/batch',
    params: {
      base64_encoded: 'true'
    },
    headers: {
      'x-rapidapi-key': '4b72e9f1e9mshf6714775d48521dp1e5c2djsnb559b0ef8536',
      'x-rapidapi-host': 'judge0-ce.p.rapidapi.com',
      'Content-Type': 'application/json'
    },
    data: {
      submissions: encodedSubmissions
    }
  };

  async function fetchData() {
    try {
      const response = await axios.request(options);
      return response.data;
    } catch (error) {
      console.error(error);
    }
  }

  return await fetchData();
}

export const submitToken = async (resultToken) => {
  const options = {
    method: 'GET',
    url: 'https://judge0-ce.p.rapidapi.com/submissions/batch',
    params: {
      tokens: resultToken.join(','),
      base64_encoded: 'true',
      fields: '*'
    },
    headers: {
      'x-rapidapi-key': '4b72e9f1e9mshf6714775d48521dp1e5c2djsnb559b0ef8536',
      'x-rapidapi-host': 'judge0-ce.p.rapidapi.com'
    }
  };

  async function fetchData() {
    try {
      const response = await axios.request(options);
      return response.data;
    } catch (error) {
      console.error(error);
    }
  }

  while (true) {
    const result = await fetchData();
    const isResultReady = result.submissions.every((value) => (value.status.id > 2));

    if (isResultReady) {
      // Decode base64 results
      const decodedSubmissions = result.submissions.map(sub => ({
        ...sub,
        stdout: sub.stdout ? Buffer.from(sub.stdout, 'base64').toString('utf-8') : null,
        stderr: sub.stderr ? Buffer.from(sub.stderr, 'base64').toString('utf-8') : null,
        compile_output: sub.compile_output ? Buffer.from(sub.compile_output, 'base64').toString('utf-8') : null,
        message: sub.message ? Buffer.from(sub.message, 'base64').toString('utf-8') : null
      }));
      return decodedSubmissions;
    }

    // Wait before polling again
    await new Promise(resolve => setTimeout(resolve, 1000));
  }
}
