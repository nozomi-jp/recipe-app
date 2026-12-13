# リスト（列）の入口
module Api
  class ListsController < ApplicationController
    # GET /api/lists：リストを左から順に返す
    def index
      lists = List.ordered
      render json: lists.as_json(only: %i[id name color position])
    end
  end
end
