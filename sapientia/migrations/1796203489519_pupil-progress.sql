-- Up Migration
-- The pupil board's progress moves from the browser to the server (student board review, 2 December 2026). Quiz answers are
-- checked here, so a win counts only when the server saw every answer; XP and coins are worked out from these rows and the
-- teacher-recorded hand-ins, never sent by the browser; purchases are refused when the pupil cannot afford them. The profile
-- photo stays in the browser (pictures of pupils are not uploaded).

-- One fight at one stage (a level of a chapter). The question order and what is left of it are kept, so the browser only ever
-- holds the question being asked, never its answer. A pupil has at most one active run; starting another abandons it.
CREATE TYPE battle_run_status AS ENUM ('active', 'won', 'lost', 'abandoned');

CREATE TABLE battle_runs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  school_id uuid NOT NULL,
  student_id uuid NOT NULL,
  -- `<chapter id>:<level>`, for example `math-1:2`; checked against the question bank by the app.
  stage_key text NOT NULL,
  -- Question ids in the order this run asked them first; a retry must not repeat the previous run's order.
  question_order text[] NOT NULL,
  -- Questions still to ask, the one being asked first. A wrong answer sends it to the back.
  queue text[] NOT NULL,
  foe_hp integer NOT NULL,
  foe_max integer NOT NULL,
  hero_hp integer NOT NULL,
  right_count integer NOT NULL DEFAULT 0,
  wrong_count integer NOT NULL DEFAULT 0,
  status battle_run_status NOT NULL DEFAULT 'active',
  started_at timestamptz NOT NULL,
  finished_at timestamptz,
  CONSTRAINT battle_runs_stage_key_format CHECK (stage_key ~ '^[a-z]+-[0-9]+:[1-4]$'),
  CONSTRAINT battle_runs_finished CHECK ((status = 'active') = (finished_at IS NULL)),
  FOREIGN KEY (school_id, student_id) REFERENCES students (school_id, id) ON DELETE CASCADE
);
CREATE INDEX battle_runs_student_stage ON battle_runs (school_id, student_id, stage_key, status);
CREATE UNIQUE INDEX battle_runs_one_active ON battle_runs (student_id) WHERE status = 'active';

-- Shop purchases. The price paid is kept, so a later price change never alters a pupil's balance.
CREATE TABLE pupil_purchases (
  school_id uuid NOT NULL,
  student_id uuid NOT NULL,
  item_id text NOT NULL,
  price integer NOT NULL,
  bought_at timestamptz NOT NULL,
  PRIMARY KEY (student_id, item_id),
  CONSTRAINT pupil_purchases_price CHECK (price > 0),
  CONSTRAINT pupil_purchases_item_format CHECK (item_id ~ '^[a-z]+-[a-z]+$'),
  FOREIGN KEY (school_id, student_id) REFERENCES students (school_id, id) ON DELETE CASCADE
);
CREATE INDEX pupil_purchases_school_student ON pupil_purchases (school_id, student_id);

-- What the pupil wears and calls their pahlawan. One row per pupil, made on the first change; no row means the defaults.
-- Values are checked against the catalogue and palette by the app; the checks here only bound their shape.
CREATE TABLE pupil_board_choices (
  school_id uuid NOT NULL,
  student_id uuid PRIMARY KEY,
  skin text NOT NULL,
  frame text NOT NULL,
  avatar text NOT NULL,
  hero_name text NOT NULL DEFAULT '',
  outfit_clothes text NOT NULL,
  outfit_sampin text NOT NULL,
  updated_at timestamptz NOT NULL,
  CONSTRAINT pupil_board_choices_hero_name_length CHECK (char_length(hero_name) <= 12),
  CONSTRAINT pupil_board_choices_values CHECK (
    skin ~ '^[a-z]{1,20}$' AND frame ~ '^[a-z]{1,20}$' AND avatar ~ '^[a-z]{1,20}$'
    AND outfit_clothes ~ '^[a-z]{1,20}$' AND outfit_sampin ~ '^[a-z]{1,20}$'
  ),
  FOREIGN KEY (school_id, student_id) REFERENCES students (school_id, id) ON DELETE CASCADE
);

-- Down Migration
DROP TABLE pupil_board_choices;
DROP TABLE pupil_purchases;
DROP TABLE battle_runs;
DROP TYPE battle_run_status;
