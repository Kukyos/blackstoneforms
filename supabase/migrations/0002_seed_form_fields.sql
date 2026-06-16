-- Blackstone FormFill Assist — seed form_fields with the paper Site Specification Form.
-- Idempotent: re-running updates the row by key.

insert into public.form_fields
  (section, key, label, type, options, required, default_value, min, max, step, helper, sort_order)
values
  -- ============================== CUSTOMER ==============================
  ('Customer', 'title', 'Title', 'chips',
    '[{"value":"Mr","label":"Mr"},{"value":"Mrs","label":"Mrs"}]'::jsonb,
    false, 'Mr', null, null, null, null, 100),

  ('Customer', 'customer_name', 'Customer name', 'text',
    null, true, null, null, null, null, null, 110),

  ('Customer', 'date', 'Date', 'date',
    null, true, null, null, null, null, 'Auto-filled to today', 120),

  ('Customer', 'building_type', 'Building type', 'chips',
    '[{"value":"Residential","label":"Residential"},
      {"value":"Commercial","label":"Commercial"},
      {"value":"Industrial","label":"Industrial"},
      {"value":"Hospital","label":"Hospital"}]'::jsonb,
    true, 'Residential', null, null, null, null, 130),

  ('Customer', 'site_address', 'Site address', 'textarea',
    null, true, null, null, null, null, null, 140),

  ('Customer', 'pincode', 'PIN code', 'pincode',
    null, true, null, null, null, null, 'Area and state autofill once entered', 150),

  ('Customer', 'contact_person', 'Contact person', 'text',
    null, true, null, null, null, null, null, 160),

  ('Customer', 'contact_number', 'Contact number', 'phone',
    null, true, null, null, null, null, null, 170),

  ('Customer', 'designation', 'Designation', 'text',
    null, false, null, null, null, null, null, 180),

  ('Customer', 'email', 'Email', 'email',
    null, false, null, null, null, null, null, 190),

  -- ============================== BUILDING ==============================
  ('Building', 'building_status', 'Building status', 'chips',
    '[{"value":"Ongoing","label":"Ongoing"},
      {"value":"Completed","label":"Completed"},
      {"value":"Foundation","label":"Foundation"},
      {"value":"Old Building","label":"Old building"}]'::jsonb,
    true, 'Ongoing', null, null, null, null, 200),

  ('Building', 'clear_opening', 'Clear opening (mm)', 'chips',
    '[{"value":"600","label":"600"},
      {"value":"700","label":"700"},
      {"value":"800","label":"800"}]'::jsonb,
    true, '700', null, null, null, null, 210),

  ('Building', 'headroom_height', 'Headroom height (mm)', 'stepper',
    null, true, '2400', 1800, 5000, 50, null, 220),

  ('Building', 'shaft_width', 'Shaft width (mm)', 'stepper',
    null, true, '1500', 800, 4000, 50, null, 230),

  ('Building', 'shaft_depth', 'Shaft depth (mm)', 'stepper',
    null, true, '1500', 800, 4000, 50, null, 240),

  ('Building', 'car_entrance_type', 'Car entrance type', 'chips',
    '[{"value":"Single","label":"Single"},
      {"value":"Double","label":"Double"}]'::jsonb,
    true, 'Single', null, null, null, null, 250),

  ('Building', 'pit_height', 'Pit height (mm)', 'stepper',
    null, true, '1500', 600, 4000, 50, null, 260),

  ('Building', 'shaft_plastering', 'Shaft plastering', 'chips',
    '[{"value":"Yes","label":"Yes"},
      {"value":"No","label":"No"}]'::jsonb,
    true, 'Yes', null, null, null, null, 270),

  -- ============================== LIFT ==============================
  ('Lift', 'lift_model', 'Lift model', 'chips',
    '[{"value":"MRL","label":"MRL"},
      {"value":"MR","label":"MR"},
      {"value":"MS Structure Shaft","label":"MS Structure Shaft"},
      {"value":"Home Lift","label":"Home Lift"},
      {"value":"Dumb Waiter","label":"Dumb Waiter"},
      {"value":"Goods Lift Auto","label":"Goods Lift (Auto)"},
      {"value":"Goods Lift Manual","label":"Goods Lift (Manual)"},
      {"value":"Stretcher Lift MRL","label":"Stretcher Lift MRL"},
      {"value":"Stretcher Lift MR","label":"Stretcher Lift MR"}]'::jsonb,
    true, 'MRL', null, null, null, null, 300),

  ('Lift', 'passengers', 'No. of passengers', 'stepper',
    null, true, '6', 1, 20, 1, null, 310),

  ('Lift', 'floors', 'No. of floors', 'stepper',
    null, true, '4', 1, 30, 1, null, 320),

  ('Lift', 'landings', 'No. of landings', 'stepper',
    null, true, '4', 1, 30, 1, null, 330),

  ('Lift', 'no_of_lifts', 'No. of lifts', 'stepper',
    null, true, '1', 1, 10, 1, null, 340),

  ('Lift', 'speed', 'Speed (m/s)', 'chips',
    '[{"value":"0.25","label":"0.25"},
      {"value":"0.50","label":"0.50"},
      {"value":"0.63","label":"0.63"},
      {"value":"1.00","label":"1.00"},
      {"value":"1.25","label":"1.25"},
      {"value":"1.50","label":"1.50"}]'::jsonb,
    true, '1.00', null, null, null, null, 350),

  -- ============================== FINISH ==============================
  ('Finish', 'door_type', 'Door type', 'multichips',
    '[{"value":"Manual","label":"Manual"},
      {"value":"Auto Center Open","label":"Auto Center Open"},
      {"value":"Auto Side Open","label":"Auto Side Open"},
      {"value":"Frameless Glass","label":"Frameless Glass"},
      {"value":"Adjacent Side Opening","label":"Adjacent Side Opening"}]'::jsonb,
    true, 'Auto Center Open', null, null, null, 'Select all that apply', 400),

  ('Finish', 'cabin_finish', 'Cabin finish', 'chips',
    '[{"value":"SS","label":"Stainless Steel"},
      {"value":"MS","label":"Mild Steel"},
      {"value":"Rose Gold","label":"Rose Gold"},
      {"value":"Gold","label":"Gold"},
      {"value":"Mirror","label":"Mirror"}]'::jsonb,
    true, 'SS', null, null, null, null, 410),

  ('Finish', 'vision', 'Vision panel', 'chips',
    '[{"value":"Plain","label":"Plain"},
      {"value":"Small","label":"Small"},
      {"value":"Big","label":"Big"}]'::jsonb,
    true, 'Plain', null, null, null, null, 420),

  ('Finish', 'cop_lop', 'COP / LOP', 'chips',
    '[{"value":"Touch","label":"Touch"},
      {"value":"Button","label":"Button"}]'::jsonb,
    true, 'Button', null, null, null, null, 430),

  -- ============================== LEAD ==============================
  ('Lead', 'enquiry_source', 'Enquiry source', 'chips',
    '[{"value":"Exe Lead","label":"Executive"},
      {"value":"Ref Lead","label":"Referral"},
      {"value":"FB Lead","label":"Facebook"},
      {"value":"Indm Lead","label":"IndiaMART"}]'::jsonb,
    true, null, null, null, null, null, 500),

  -- ============================== NOTES ==============================
  ('Notes', 'exec_remarks', 'Remarks (special requests, custom specs)', 'textarea',
    null, false, null, null, null, null,
    'Capture every customer-specific note here — this is the most important field for quoting.',
    600)

on conflict (key) do update set
  section       = excluded.section,
  label         = excluded.label,
  type          = excluded.type,
  options       = excluded.options,
  required      = excluded.required,
  default_value = excluded.default_value,
  min           = excluded.min,
  max           = excluded.max,
  step          = excluded.step,
  helper        = excluded.helper,
  sort_order    = excluded.sort_order;
