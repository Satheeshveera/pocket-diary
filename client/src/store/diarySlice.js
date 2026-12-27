import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';

const API = import.meta.env.VITE_API_URL;

// Async Actions
export const fetchTransactions = createAsyncThunk('diary/fetchTx', async () => {
  const res = await axios.get(`${API}/api/transactions`);
  return res.data;
});

export const addTransaction = createAsyncThunk('diary/addTx', async (tx) => {
  const res = await axios.post(`${API}/api/transactions`, tx);
  return res.data;
});

export const deleteTransaction = createAsyncThunk('diary/deleteTx', async (id) => {
  await axios.delete(`${API}/api/transactions/${id}`);
  return id;
});

export const fetchNotes = createAsyncThunk('diary/fetchNotes', async () => {
  const res = await axios.get(`${API}/api/notes`);
  return res.data;
});

export const addNote = createAsyncThunk('diary/addNote', async (note) => {
  const res = await axios.post(`${API}/api/notes`, note);
  return res.data;
});

// Add this right below addNote
export const deleteNote = createAsyncThunk('diary/deleteNote', async (id) => {
  await axios.delete(`${API}/api/notes/${id}`);
  return id;
});

const diarySlice = createSlice({
  name: 'diary',
  initialState: { transactions: [], notes: [], status: 'idle' },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchTransactions.fulfilled, (state, action) => {
        state.transactions = action.payload;
      })
      .addCase(addTransaction.fulfilled, (state, action) => {
        state.transactions.unshift(action.payload);
      })
      .addCase(deleteTransaction.fulfilled, (state, action) => {
        state.transactions = state.transactions.filter((t) => t._id !== action.payload);
      })
      .addCase(fetchNotes.fulfilled, (state, action) => {
        state.notes = action.payload;
      })
      .addCase(addNote.fulfilled, (state, action) => {
        state.notes.unshift(action.payload);
      })
      .addCase(deleteNote.fulfilled, (state, action) => {
        state.notes = state.notes.filter((n) => n._id !== action.payload);
      });
  }
});

export default diarySlice.reducer;