import { useState } from "react";

const emptyForm = { title: "", poster: "", year: "", genre: "", rating: "" };

export default function AddMovieForm({ onAddMovie }) {
  const [form, setForm] = useState(emptyForm);

  const handleChange = ({ target: { name, value } }) => {
    setForm((current) => ({ ...current, [name]: value }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!form.title.trim()) return;

    onAddMovie(form);
    setForm(emptyForm);
  };

  return (
    <form className="card mb-6 bg-base-100 shadow-xl" onSubmit={handleSubmit}>
      <div className="card-body">
        <h2 className="card-title">Add a Movie</h2>
        <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-5">
          <input
            className="input input-bordered"
            name="title"
            value={form.title}
            onChange={handleChange}
            placeholder="Title"
            required
          />
          <input
            className="input input-bordered"
            name="poster"
            value={form.poster}
            onChange={handleChange}
            placeholder="Poster URL"
            required
          />
          <input
            className="input input-bordered"
            name="year"
            type="number"
            min="1888"
            value={form.year}
            onChange={handleChange}
            placeholder="Year"
            required
          />
          <input
            className="input input-bordered"
            name="genre"
            value={form.genre}
            onChange={handleChange}
            placeholder="Genre"
            required
          />
          <input
            className="input input-bordered"
            name="rating"
            type="number"
            min="0"
            max="10"
            step="0.1"
            value={form.rating}
            onChange={handleChange}
            placeholder="Rating"
            required
          />
        </div>
        <div className="card-actions justify-end">
          <button className="btn btn-primary" type="submit">
            Add Movie
          </button>
        </div>
      </div>
    </form>
  );
}
