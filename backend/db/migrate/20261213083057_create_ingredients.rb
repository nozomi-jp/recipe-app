# 材料の表を作る。1行が「食材・分量・単位」（要件定義書 6.1）
class CreateIngredients < ActiveRecord::Migration[8.1]
  def change
    create_table :ingredients do |t|
      # どのレシピの材料か。レシピを消すと、材料もいっしょに消える
      t.references :recipe, null: false, foreign_key: { on_delete: :cascade }
      t.string :name, limit: 30, null: false               # 食材（1〜30文字）
      t.string :amount, limit: 10, null: false, default: "" # 分量（10文字まで。空でもよい）
      t.string :unit, limit: 10, null: false, default: ""   # 単位（10文字まで。空でもよい）
      t.integer :position, null: false                      # 並び順（上から）
      t.timestamps
    end
    add_index :ingredients, %i[recipe_id position]

    add_check_constraint :ingredients, "CHAR_LENGTH(name) >= 1", name: "ingredients_name_not_empty"
  end
end
