require('dotenv').config();
const express = require('express');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json({ limit: '1mb' }));

// ---- Config from .env ----
const FULL_NAME = (process.env.FULL_NAME || 'john_doe').toLowerCase();
const DOB_DDMMYYYY = process.env.DOB_DDMMYYYY || '17091999';
const EMAIL = process.env.EMAIL || 'john@xyz.com';
const ROLL_NUMBER = process.env.ROLL_NUMBER || 'ABCD123';

const USER_ID = `${FULL_NAME}_${DOB_DDMMYYYY}`;

// ---- Helpers ----
const isAlpha = (s) => /^[A-Za-z]+$/.test(s);
const isNumericString = (s) => /^-?\d+$/.test(s);
const isAllSpecial = (s) => /^[^A-Za-z0-9]+$/.test(s);

const altCaps = (s) =>
  s.split('').map((ch, i) => (i % 2 === 0 ? ch.toUpperCase() : ch.toLowerCase())).join('');

// ---- Route ----
app.post('/bfhl', (req, res) => {
  try {
    const payload = req.body;
    const base = {
      user_id: USER_ID,
      email: EMAIL,
      roll_number: ROLL_NUMBER
    };

    if (!payload || !Array.isArray(payload.data)) {
      return res.status(200).json({
        is_success: false,
        ...base,
        odd_numbers: [],
        even_numbers: [],
        alphabets: [],
        special_characters: [],
        sum: "0",
        concat_string: "",
      });
    }

    const items = payload.data.map((x) =>
      typeof x === 'string' ? x : (x === null || x === undefined) ? '' : String(x)
    );

    const odd = [];
    const even = [];
    const alphabets = [];
    let letters = [];
    let sum = 0n;

    for (const token of items) {
      const letterMatches = token.match(/[A-Za-z]/g);
      if (letterMatches) letters.push(...letterMatches);

      if (isNumericString(token)) {
        try {
          const n = BigInt(token);
          if (n % 2n === 0n) even.push(token);
          else odd.push(token);
          sum += n;
        } catch {}
      } else if (isAlpha(token)) {
        alphabets.push(token.toUpperCase());
      } else if (isAllSpecial(token)) {
        specials.push(token);
      }
    }
    return res.status(200).json({
      is_success: true,
      ...base,
      odd_numbers: odd,
      even_numbers: even,
      alphabets,
      special_characters: specials,
      sum: sum.toString(),
      concat_string: concatString
    });
  } catch (err) {
    return res.status(200).json({
      is_success: false,
      user_id: USER_ID,
      email: EMAIL,
      roll_number: ROLL_NUMBER,
      odd_numbers: [],
      even_numbers: [],
      alphabets: [],
      special_characters: [],
      sum: "0",
      concat_string: "",
      error: "Server error"
    });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`BFHL API running on port ${PORT}`));
