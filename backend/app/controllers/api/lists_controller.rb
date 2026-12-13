# リスト（列）の入口
module Api
  class ListsController < ApplicationController
    # GET /api/lists：リストを左から順に、中のレシピ（カードに出す分だけ）といっしょに返す
    def index
      lists = List.ordered.includes(:recipes)
      render json: lists.as_json(
        only: %i[id name color position],
        include: { recipes: { only: %i[id name genre servings cooking_minutes position] } }
      )
    end
  end
end
