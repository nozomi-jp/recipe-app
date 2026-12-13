# リスト（列）の入口
module Api
  class ListsController < ApplicationController
    # GET /api/lists：リストを左から順に、中のレシピ（カードに出す分だけ）といっしょに返す
    def index
      lists = List.ordered.includes(recipes: :ingredients)
      render json: lists.as_json(
        only: %i[id name color position],
        include: {
          recipes: {
            only: %i[id name genre emoji servings cooking_minutes position],
            # 食材の名前は、検索に使う（F-10）
            include: { ingredients: { only: %i[name] } }
          }
        }
      )
    end

    # POST /api/lists：リストを足す（F-02）。色を選ばなければ白鼠
    def create
      list = List.new(list_params)
      list.color = "silver" if list.color.blank?
      save_and_render(list, :created)
    end

    # PATCH /api/lists/:id：リストの名前・色を変える（F-03）
    def update
      list = List.find(params[:id])
      list.assign_attributes(list_params)
      save_and_render(list, :ok)
    end

    # DELETE /api/lists/:id：リストを消す（F-04）。中のレシピと材料もいっしょに消える
    def destroy
      List.find(params[:id]).destroy!
      head :no_content
    end

    private

    def list_params
      params.require(:list).permit(:name, :color)
    end

    def save_and_render(list, status)
      if list.save
        render json: list_json(list), status: status
      else
        # 決まりに合わないときは、保存せずに、日本語の理由を返す（NFR-08）
        render json: { errors: list.errors.full_messages.uniq }, status: :unprocessable_content
      end
    end

    def list_json(list)
      list.as_json(only: %i[id name color position])
    end
  end
end
