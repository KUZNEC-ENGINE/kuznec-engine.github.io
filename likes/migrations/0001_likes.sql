CREATE TABLE likes (
  article TEXT NOT NULL,
  voter BLOB NOT NULL,
  PRIMARY KEY (article, voter)
) WITHOUT ROWID;

CREATE TABLE totals (
  article TEXT PRIMARY KEY,
  likes INTEGER NOT NULL CHECK (likes >= 0)
);

CREATE TRIGGER count_like AFTER INSERT ON likes BEGIN
  INSERT INTO totals (article, likes) VALUES (NEW.article, 1)
  ON CONFLICT (article) DO UPDATE SET likes = likes + 1;
END;

CREATE TRIGGER count_unlike AFTER DELETE ON likes BEGIN
  UPDATE totals SET likes = likes - 1 WHERE article = OLD.article;
END;
