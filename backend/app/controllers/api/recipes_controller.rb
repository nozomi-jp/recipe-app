# レシピの入口
module Api
  class RecipesController < ApplicationController
    # GET /api/recipes/:id：レシピ1つを、材料といっしょに返す（見る画面で使う）
    def show
      recipe = Recipe.includes(:ingredients).find(params[:id])
      render json: recipe_json(recipe)
    end

    # POST /api/recipes：レシピを追加する（F-05）
    def create
      recipe = Recipe.new(recipe_params)
      if recipe.save
        render json: recipe_json(recipe), status: :created
      else
        # 決まりに合わないときは、保存せずに、日本語の理由を返す（NFR-08）
        render json: { errors: recipe.errors.full_messages.uniq }, status: :unprocessable_content
      end
    end

    # PATCH /api/recipes/:id：レシピと材料を直す（F-06）。材料は、送られてきた行で入れかえる
    # どのリストに入っているかは、ここでは変えない（カードの移動はステップ7）
    def update
      recipe = Recipe.includes(:ingredients).find(params[:id])
      recipe.ingredients.each(&:mark_for_destruction)
      recipe.assign_attributes(recipe_params.except(:list_id))
      if recipe.save
        render json: recipe_json(recipe.reload)
      else
        render json: { errors: recipe.errors.full_messages.uniq }, status: :unprocessable_content
      end
    end

    # DELETE /api/recipes/:id：レシピを消す（F-07）。材料もいっしょに消える
    def destroy
      Recipe.find(params[:id]).destroy!
      head :no_content
    end

    private

    # 受け取ってよい項目だけを通す。材料は上から順に並び順をつける
    def recipe_params
      permitted = params.require(:recipe).permit(
        :list_id, :name, :genre, :servings, :cooking_minutes, :steps, :memo,
        ingredients: %i[name amount unit]
      )
      # 食材が空の行は保存しないので、先にのぞいてから、上から順に並び順をつける
      ingredients = Array(permitted.delete(:ingredients)).reject { |item| item[:name].to_s.strip.empty? }
      permitted[:ingredients_attributes] = ingredients.each_with_index.map do |item, index|
        item.to_h.merge(position: index)
      end
      permitted
    end

    def recipe_json(recipe)
      recipe.as_json(
        only: %i[id list_id name genre servings cooking_minutes steps memo position],
        include: { ingredients: { only: %i[id name amount unit position] } }
      )
    end
  end
end
