# レシピの表を作る（要件定義書 6.1）
class CreateRecipes < ActiveRecord::Migration[8.1]
  def change
    create_table :recipes do |t|
      # どのリストに入っているか。リストを消すと、中のレシピもいっしょに消える（F-04）
      t.references :list, null: false, foreign_key: { on_delete: :cascade }
      t.string :name, limit: 50, null: false   # 料理名（1〜50文字）
      t.integer :servings                       # 何人分（1〜99。入れなくてもよい）
      t.integer :cooking_minutes                # 調理時間（分）（1〜999。入れなくてもよい）
      t.text :steps                             # 作り方（4000文字まで）
      t.text :memo                              # メモ（1000文字まで）
      t.integer :position, null: false          # リストの中の並び順（上から）
      t.timestamps
    end
    add_index :recipes, %i[list_id position]

    # データベースでも、決まりに合わないデータを入れられないようにする（NFR-16）
    add_check_constraint :recipes, "CHAR_LENGTH(name) >= 1", name: "recipes_name_not_empty"
    add_check_constraint :recipes, "servings IS NULL OR servings BETWEEN 1 AND 99", name: "recipes_servings_range"
    add_check_constraint :recipes, "cooking_minutes IS NULL OR cooking_minutes BETWEEN 1 AND 999", name: "recipes_cooking_minutes_range"
    add_check_constraint :recipes, "steps IS NULL OR CHAR_LENGTH(steps) <= 4000", name: "recipes_steps_length"
    add_check_constraint :recipes, "memo IS NULL OR CHAR_LENGTH(memo) <= 1000", name: "recipes_memo_length"
  end
end
