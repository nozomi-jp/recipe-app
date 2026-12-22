require "test_helper"

# レシピの API（F-05〜F-09・F-12・F-13・F-16、NFR-08・NFR-09・NFR-16）
class Api::RecipesTest < ActionDispatch::IntegrationTest
  setup do
    @main = List.create!(name: "主菜", color: "red", position: 0)
    @side = List.create!(name: "副菜", color: "green", position: 1)
  end

  # --- 追加（POST /api/recipes） ---

  test "料理名だけでレシピを追加できる（F-05・AT-05）" do
    post_json "/api/recipes", { recipe: { list_id: @main.id, name: "肉じゃが" } }

    assert_response :created
    assert_equal "肉じゃが", json["name"]
    assert_equal @main.id, json["list_id"]
  end

  test "新しいレシピは、リストのいちばん下に入る（F-05・AT-35）" do
    @main.recipes.create!(name: "しょうが焼き")
    @main.recipes.create!(name: "からあげ")

    post_json "/api/recipes", { recipe: { list_id: @main.id, name: "肉じゃが" } }

    assert_response :created
    assert_equal 2, json["position"]
  end

  test "すべての項目を入れて追加でき、材料は上から順に並ぶ（F-05・AT-07）" do
    post_json "/api/recipes", {
      recipe: {
        list_id: @main.id, name: "肉じゃが", genre: "wa", servings: 4, cooking_minutes: 30,
        steps: "切って煮る", memo: "甘めにする", link: "https://example.com/nikujaga", emoji: "🥔",
        ingredients: [
          { name: "じゃがいも", amount: "3", unit: "個" },
          { name: "しょうゆ", amount: "2", unit: "大さじ" }
        ]
      }
    }

    assert_response :created
    assert_equal "wa", json["genre"]
    assert_equal 4, json["servings"]
    assert_equal 30, json["cooking_minutes"]
    assert_equal "https://example.com/nikujaga", json["link"]
    assert_equal "🥔", json["emoji"]
    assert_equal %w[じゃがいも しょうゆ], json["ingredients"].map { |item| item["name"] }
    assert_equal [ 0, 1 ], json["ingredients"].map { |item| item["position"] }
  end

  test "食材が空の行は保存しない（6.1）" do
    post_json "/api/recipes", {
      recipe: {
        list_id: @main.id, name: "肉じゃが",
        ingredients: [ { name: "", amount: "1", unit: "個" }, { name: "じゃがいも", amount: "3", unit: "個" } ]
      }
    }

    assert_response :created
    assert_equal [ "じゃがいも" ], json["ingredients"].map { |item| item["name"] }
  end

  test "分量の全角の数字・「／」・「．」は半角にそろえる（6.1・AT-39）" do
    post_json "/api/recipes", {
      recipe: {
        list_id: @main.id, name: "肉じゃが",
        ingredients: [
          { name: "砂糖", amount: "１／２", unit: "大さじ" },
          { name: "水", amount: "１．５", unit: "カップ" },
          { name: "塩", amount: "少々", unit: "" }
        ]
      }
    }

    assert_response :created
    assert_equal %w[1/2 1.5 少々], json["ingredients"].map { |item| item["amount"] }
  end

  test "料理名に HTML のタグを入れても、そのままの文字で保存して返す（AT-27）" do
    post_json "/api/recipes", { recipe: { list_id: @main.id, name: "<b>テスト</b>" } }

    assert_response :created
    assert_equal "<b>テスト</b>", json["name"]
  end

  test "料理名が空・空白だけのレシピは、データベースに入らない（NFR-08・NFR-16・AT-29）" do
    [ "", "   ", nil ].each do |name|
      assert_no_difference -> { Recipe.count } do
        post_json "/api/recipes", { recipe: { list_id: @main.id, name: name } }
      end
      assert_response :unprocessable_content
      assert_includes json["errors"], "料理名を入れてください"
    end
  end

  test "参考リンクが http:// か https:// で始まらないときは、保存しない（NFR-09・AT-28）" do
    [ "javascript:alert(1)", "ftp://example.com/", "example.com" ].each do |link|
      assert_no_difference -> { Recipe.count } do
        post_json "/api/recipes", { recipe: { list_id: @main.id, name: "肉じゃが", link: link } }
      end
      assert_response :unprocessable_content
      assert_not_empty json["errors"], "#{link} のときに理由が返っていない"
    end
  end

  test "決まりに合わない値は、保存せずに理由を返す（NFR-08）" do
    [
      { name: "あ" * 51 },
      { genre: "french" },
      { servings: 0 },
      { servings: 100 },
      { cooking_minutes: 1000 },
      { emoji: "🐶" },
      { memo: "あ" * 1001 },
      { ingredients: Array.new(51) { |i| { name: "食材#{i}" } } }
    ].each do |attrs|
      assert_no_difference -> { Recipe.count } do
        post_json "/api/recipes", { recipe: { list_id: @main.id, name: "肉じゃが" }.merge(attrs) }
      end
      assert_response :unprocessable_content
      assert_not_empty json["errors"], "#{attrs.keys} のときに理由が返っていない"
    end
  end

  test "ないリストには追加できない" do
    assert_no_difference -> { Recipe.count } do
      post_json "/api/recipes", { recipe: { list_id: 0, name: "肉じゃが" } }
    end
    assert_response :unprocessable_content
  end

  # --- 1つ見る（GET /api/recipes/:id） ---

  test "レシピ1つを、材料といっしょに返す（F-06）" do
    recipe = @main.recipes.create!(name: "肉じゃが", servings: 4)
    recipe.ingredients.create!(name: "しょうゆ", position: 1)
    recipe.ingredients.create!(name: "じゃがいも", position: 0)

    get "/api/recipes/#{recipe.id}"

    assert_response :ok
    assert_equal "肉じゃが", json["name"]
    assert_equal 4, json["servings"]
    assert_equal %w[じゃがいも しょうゆ], json["ingredients"].map { |item| item["name"] }
  end

  test "ないレシピを見ようとすると、404 を返す" do
    get "/api/recipes/0"

    assert_response :not_found
  end

  # --- 変更（PATCH /api/recipes/:id） ---

  test "項目を直すと、材料は送った行で入れかわる（F-06・AT-08）" do
    recipe = @main.recipes.create!(name: "肉じゃが")
    recipe.ingredients.create!(name: "じゃがいも", amount: "3", unit: "個", position: 0)

    patch_json "/api/recipes/#{recipe.id}", {
      recipe: { name: "肉じゃが（改）", genre: "wa", ingredients: [ { name: "にんじん", amount: "1", unit: "本" } ] }
    }

    assert_response :ok
    assert_equal "肉じゃが（改）", json["name"]
    assert_equal "wa", json["genre"]
    assert_equal [ "にんじん" ], json["ingredients"].map { |item| item["name"] }
    assert_equal [ "にんじん" ], recipe.reload.ingredients.map(&:name)
  end

  test "直すときに list_id を送っても、リストは変わらない（移動は move で行う）" do
    recipe = @main.recipes.create!(name: "肉じゃが")

    patch_json "/api/recipes/#{recipe.id}", { recipe: { name: "肉じゃが", list_id: @side.id } }

    assert_response :ok
    assert_equal @main.id, recipe.reload.list_id
  end

  test "決まりに合わない値で直そうとすると、元の内容のまま変わらない" do
    recipe = @main.recipes.create!(name: "肉じゃが")
    recipe.ingredients.create!(name: "じゃがいも", position: 0)

    patch_json "/api/recipes/#{recipe.id}", { recipe: { name: "", ingredients: [ { name: "にんじん" } ] } }

    assert_response :unprocessable_content
    recipe.reload
    assert_equal "肉じゃが", recipe.name
    assert_equal [ "じゃがいも" ], recipe.ingredients.map(&:name)
  end

  # --- カードの移動（PATCH /api/recipes/:id/move） ---

  test "同じリストの中で順番を入れかえられる（F-08・AT-11）" do
    a = @main.recipes.create!(name: "A")
    b = @main.recipes.create!(name: "B")
    c = @main.recipes.create!(name: "C")

    patch_json "/api/recipes/#{c.id}/move", { list_id: @main.id, position: 0 }

    assert_response :no_content
    assert_equal %w[C A B], @main.recipes.reload.map(&:name)
    assert_equal [ 0, 1, 2 ], @main.recipes.map(&:position)
    assert_equal [ c.id, a.id, b.id ], @main.recipes.map(&:id)
  end

  test "別のリストに移すと、行き先に入り、元のリストのすきまがつまる（F-08・AT-10）" do
    @main.recipes.create!(name: "A")
    b = @main.recipes.create!(name: "B")
    @main.recipes.create!(name: "C")
    @side.recipes.create!(name: "X")

    patch_json "/api/recipes/#{b.id}/move", { list_id: @side.id, position: 1 }

    assert_response :no_content
    assert_equal %w[A C], @main.recipes.reload.map(&:name)
    assert_equal [ 0, 1 ], @main.recipes.map(&:position)
    assert_equal %w[X B], @side.recipes.reload.map(&:name)
    assert_equal [ 0, 1 ], @side.recipes.map(&:position)
  end

  test "元のリストの元の場所に戻せる（Ctrl＋Z で使う。F-16・AT-40）" do
    @main.recipes.create!(name: "A")
    b = @main.recipes.create!(name: "B")
    @main.recipes.create!(name: "C")

    patch_json "/api/recipes/#{b.id}/move", { list_id: @side.id, position: 0 }
    patch_json "/api/recipes/#{b.id}/move", { list_id: @main.id, position: 1 }

    assert_response :no_content
    assert_equal %w[A B C], @main.recipes.reload.map(&:name)
    assert_empty @side.recipes.reload
  end

  test "場所に、リストの長さより大きい数を送ると、いちばん下に入る" do
    @side.recipes.create!(name: "X")
    a = @main.recipes.create!(name: "A")

    patch_json "/api/recipes/#{a.id}/move", { list_id: @side.id, position: 99 }

    assert_response :no_content
    assert_equal %w[X A], @side.recipes.reload.map(&:name)
  end

  test "場所がマイナスや数でないときは、動かさずに理由を返す" do
    a = @main.recipes.create!(name: "A")

    [ -1, "abc" ].each do |position|
      patch_json "/api/recipes/#{a.id}/move", { list_id: @side.id, position: position }

      assert_response :unprocessable_content
      assert_equal @main.id, a.reload.list_id
    end
  end

  test "ないリストには移せない" do
    a = @main.recipes.create!(name: "A")

    patch_json "/api/recipes/#{a.id}/move", { list_id: 0, position: 0 }

    assert_response :not_found
    assert_equal @main.id, a.reload.list_id
  end

  # --- 削除（DELETE /api/recipes/:id） ---

  test "レシピを消すと、材料もいっしょに消える（F-07・AT-09）" do
    recipe = @main.recipes.create!(name: "肉じゃが")
    recipe.ingredients.create!(name: "じゃがいも", position: 0)
    other = @main.recipes.create!(name: "しょうが焼き")

    delete "/api/recipes/#{recipe.id}"

    assert_response :no_content
    assert_not Recipe.exists?(recipe.id)
    assert_equal 0, Ingredient.where(recipe_id: recipe.id).count
    assert Recipe.exists?(other.id), "ほかのレシピまで消えている"
  end
end
