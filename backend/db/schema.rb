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

ActiveRecord::Schema[8.1].define(version: 2026_12_13_140000) do
  create_table "ingredients", charset: "utf8mb4", collation: "utf8mb4_0900_ai_ci", force: :cascade do |t|
    t.bigint "recipe_id", null: false
    t.string "name", limit: 30, null: false
    t.string "amount", limit: 10, default: "", null: false
    t.string "unit", limit: 10, default: "", null: false
    t.integer "position", null: false
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["recipe_id", "position"], name: "index_ingredients_on_recipe_id_and_position"
    t.index ["recipe_id"], name: "index_ingredients_on_recipe_id"
    t.check_constraint "char_length(`name`) >= 1", name: "ingredients_name_not_empty"
  end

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

  create_table "recipes", charset: "utf8mb4", collation: "utf8mb4_0900_ai_ci", force: :cascade do |t|
    t.bigint "list_id", null: false
    t.string "name", limit: 50, null: false
    t.string "genre", limit: 10, default: "", null: false
    t.integer "servings"
    t.integer "cooking_minutes"
    t.text "steps"
    t.text "memo"
    t.string "link", limit: 2000, default: "", null: false
    t.string "emoji", limit: 8, default: "", null: false
    t.integer "position", null: false
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["list_id", "position"], name: "index_recipes_on_list_id_and_position"
    t.index ["list_id"], name: "index_recipes_on_list_id"
    t.check_constraint "(`cooking_minutes` is null) or (`cooking_minutes` between 1 and 999)", name: "recipes_cooking_minutes_range"
    t.check_constraint "(`link` = _utf8mb4'') or (`link` like _utf8mb4'http://%') or (`link` like _utf8mb4'https://%')", name: "recipes_link_http"
    t.check_constraint "(`memo` is null) or (char_length(`memo`) <= 1000)", name: "recipes_memo_length"
    t.check_constraint "(`servings` is null) or (`servings` between 1 and 99)", name: "recipes_servings_range"
    t.check_constraint "(`steps` is null) or (char_length(`steps`) <= 4000)", name: "recipes_steps_length"
    t.check_constraint "`genre` in (_utf8mb4'',_utf8mb4'wa',_utf8mb4'yo',_utf8mb4'chu')", name: "recipes_genre_choices"
    t.check_constraint "char_length(`name`) >= 1", name: "recipes_name_not_empty"
  end

  add_foreign_key "ingredients", "recipes", on_delete: :cascade
  add_foreign_key "recipes", "lists", on_delete: :cascade
end
