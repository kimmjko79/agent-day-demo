CREATE TABLE production_batches (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  production_volume integer NOT NULL,
  production_cost double precision NOT NULL,
  supplier_quality double precision NOT NULL,
  delivery_delay double precision NOT NULL,
  defect_rate double precision NOT NULL,
  quality_score double precision NOT NULL,
  maintenance_hours double precision NOT NULL,
  downtime_percentage double precision NOT NULL,
  inventory_turnover double precision NOT NULL,
  stockout_rate double precision NOT NULL,
  worker_productivity double precision NOT NULL,
  safety_incidents integer NOT NULL,
  energy_consumption double precision NOT NULL,
  energy_efficiency double precision NOT NULL,
  additive_process_time double precision NOT NULL,
  additive_material_cost double precision NOT NULL,
  defect_status integer NOT NULL
);

COPY production_batches (
  production_volume, production_cost, supplier_quality, delivery_delay,
  defect_rate, quality_score, maintenance_hours, downtime_percentage,
  inventory_turnover, stockout_rate, worker_productivity, safety_incidents,
  energy_consumption, energy_efficiency, additive_process_time,
  additive_material_cost, defect_status
) FROM '/data/manufacturing_defect_dataset.csv' WITH (FORMAT csv, HEADER true);

CREATE TABLE corrective_actions (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  batch_id integer NOT NULL REFERENCES production_batches(id),
  description text NOT NULL CHECK (length(trim(description)) > 0),
  owner text NOT NULL CHECK (length(trim(owner)) > 0),
  status text NOT NULL CHECK (status IN ('open', 'in_progress', 'done')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX corrective_actions_batch_id_idx ON corrective_actions(batch_id);
