# This file is auto-generated from the current state of the database. Instead
# of editing this file, please use the migrations feature of Active Record to
# incrementally modify your database, and then regenerate this schema definition.
#
# This file is the source Rails uses to define your schema when running `bin/rails
# db:schema:load`. When creating a new database, `bin/rails db:schema:load` tends to
# be faster and is potentially less error prone than running all of your
# migrations from scratch. Old migrations may fail to apply correctly if those
# migrations use external dependencies or application code.
#
# It's strongly recommended that you check this file into your version control system.

ActiveRecord::Schema[8.1].define(version: 2026_12_13_082037) do
  create_table "lists", charset: "utf8mb4", collation: "utf8mb4_0900_ai_ci", force: :cascade do |t|
    t.string "name", limit: 20, null: false
    t.string "color", limit: 20, default: "silver", null: false
    t.integer "position", null: false
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["position"], name: "index_lists_on_position"
    t.check_constraint "`color` in (_utf8mb4'yellow',_utf8mb4'red',_utf8mb4'green',_utf8mb4'blue',_utf8mb4'purple',_utf8mb4'linen',_utf8mb4'silver')", name: "lists_color_check"
    t.check_constraint "char_length(`name`) >= 1", name: "lists_name_not_empty"
  end
end
