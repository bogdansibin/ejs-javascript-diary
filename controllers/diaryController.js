import e from "express";
import db from "../config/db.js";
import { diaryEntryValidation } from "../middleware/diaryValidator.js";
import { validationResult } from "express-validator";


export const renderNewEntry = (req, res) => {
  res.render("new-entry", {
    errors: [],
    old: {},
    errorMessage: null,
  });
};

export const renderEditEntry = async (req, res) => {
  const { entry, rating } = req.body;
  try {
    await db.query(
      `UPDATE diary_entries
       SET content = $1, rating = $2
       WHERE id = $3 AND user_id = $4`,
      [entry, rating, req.params.id, req.user.id]
    );

    res.redirect(`/diary-entry/${req.params.id}`);
  } catch (err) {
    console.error("Failed to update diary entry:", err);
    res.status(500).send("Something went wrong");
  }
};

export const postNewEntry = async (req, res) => {
  const { title, rating, entry } = req.body;
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    return res.status(400).render("new-entry", {
      errors: errors.array(),
      old: req.body,
      errorMessage: "Please fix the errors below.",
    });
  }

  const date = new Date();

  try {
    const result = await db.query(
      `INSERT INTO diary_entries (user_id, title, content, entry_date, rating, created_at)
       VALUES ($1, $2, $3, $4, $5, NOW()) RETURNING id`,
      [req.user.id, title, entry, date, rating]
    );

    const newEntryId = result.rows[0].id;
    res.redirect(`/diary-entry/${newEntryId}`);
  } catch (err) {
    console.error("Failed to save diary entry:", err);
    res.status(500).send("Something went wrong!");
  }
};
export const cancelNewEntry = (req, res) => {
  res.redirect("/diary");
};

export const deleteDiaryEntry = async (req, res) => {
  const entryId = req.params.id;

  try {
    await db.query(
      "DELETE FROM diary_entries WHERE id = $1 AND user_id = $2",
      [entryId, req.user.id]
    );
    res.redirect("/diary");
  } catch (err) {
    console.error("Failed to delete entry:", err);
    res.status(500).send("Something went wrong while deleting the entry.");
  }
};

export const getDiaryEntry = async (req, res) => {
  const entryId = req.params.id;

  try {
    const result = await db.query(
      `SELECT content, title, entry_date, rating FROM diary_entries WHERE id = $1`,
      [entryId]
    );

    if (result.rows.length === 0) {
      return res.status(404).send("Diary entry not found.");
    }

    const entry = result.rows[0];

    const moodMap = {
      5: "🌟 Amazing",
      4: "😊 Good",
      3: "😐 Okay",
      2: "😕 Bad",
      1: "😞 Terrible"
    };

    res.render("view-entry.ejs", {
      entryId: entryId,
      title: entry.title,
      content: entry.content,
      date: entry.entry_date,
      rating: entry.rating,
      mood: moodMap[entry.rating]
    });
  } catch (err) {
    console.error("Error loading diary entry:", err);
    res.status(500).send("Something went wrong.");
  }
};
export const editEntry = async (req, res) => {
  try {
    const result = await db.query(
      `SELECT * FROM diary_entries WHERE id = $1 AND user_id = $2`,
      [req.params.id, req.user.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).send('Not found');
    }

    const entry = result.rows[0];
    res.render('edit-entry.ejs', { entry, errors: [] });
  } catch (err) {
    console.error("Error fetching diary entry:", err);
    res.status(500).send("Something went wrong.");
  }
};

export const getDiary = async (req, res) => {
  try {
    const result = await db.query(
      `SELECT id, title, entry_date, rating FROM diary_entries WHERE user_id = $1 ORDER BY entry_date DESC`,
      [req.user.id]
    );

    const countResult = await db.query(
      `SELECT COUNT(*) FROM diary_entries WHERE user_id = $1`,
      [req.user.id]
    );

    const moodMap = {
      5: "🌟 Amazing",
      4: "😊 Good",
      3: "😐 Okay",
      2: "😕 Bad",
      1: "😞 Terrible"
    };

    res.render("diary.ejs", {
      entries: result.rows,
      moodMap: moodMap,
      totalEntries: parseInt(countResult.rows[0].count)
    });
  } catch (err) {
    console.error("Failed to load diary entries:", err);
    res.status(500).send("Something went wrong.");
  }
};


